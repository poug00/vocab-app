from dataclasses import dataclass
from datetime import date, datetime, timedelta, timezone
from typing import List, Optional
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

from sqlalchemy import case, func, or_
from sqlalchemy.orm import Session, joinedload

from app.core.security import as_utc
from app.models.domain import Folder, ReviewLog, ReviewState, Word, word_folder

# --- Spaced Repetition Scheduling (SM-2 inspired) ---------------------------
#
# Ratings map to a 1-5 scale:
#   1 (Again)     -> lapse: relearn almost immediately, ease penalised
#   2 (Hard)      -> short interval, ease reduced
#   3 (Good)      -> standard progression
#   4 (Very good) -> progression, ease held
#   5 (Perfect)   -> progression, ease increased
#
# A word's very first graded review uses BASE_INTERVALS_DAYS directly. From then
# on the interval grows multiplicatively (previous interval x ease/growth), so
# well-known words are shown less and less often — genuine spaced repetition,
# not a flat lookup table.

MINUTE_IN_DAYS = 1.0 / 1440.0

BASE_INTERVALS_DAYS = {
    1: MINUTE_IN_DAYS,  # ~1 minute
    2: 1.0,
    3: 3.0,
    4: 7.0,
    5: 14.0,
}

# How each grade nudges the ease factor.
EASE_DELTA = {1: -0.20, 2: -0.15, 3: -0.05, 4: 0.0, 5: 0.10}

DEFAULT_EASE = 2.5
MIN_EASE = 1.3
MAX_EASE = 3.0

# Hard passes grow the interval slowly rather than by the full ease factor.
HARD_GROWTH = 1.2


@dataclass
class ScheduleResult:
    next_review: datetime
    interval_days: float
    ease_factor: float


def schedule_review(state: Optional[ReviewState], score: int, now: datetime) -> ScheduleResult:
    """Compute the next review interval for a rating.

    `state` is the existing ReviewState (or None for a word's first review).
    Returns the new interval, ease factor, and next_review timestamp.
    """
    score = score if score in BASE_INTERVALS_DAYS else 3

    ease = state.ease_factor if state and state.ease_factor else DEFAULT_EASE
    prev_interval = state.interval_days if state and state.interval_days else 0.0
    is_first_review = prev_interval <= 0.0

    ease = max(MIN_EASE, min(MAX_EASE, ease + EASE_DELTA[score]))

    if score == 1:
        # Lapse: reset the interval, relearn shortly.
        interval_days = BASE_INTERVALS_DAYS[1]
    elif is_first_review:
        interval_days = BASE_INTERVALS_DAYS[score]
    else:
        growth = HARD_GROWTH if score == 2 else ease
        interval_days = max(BASE_INTERVALS_DAYS[score], prev_interval * growth)

    return ScheduleResult(
        next_review=now + timedelta(days=interval_days),
        interval_days=interval_days,
        ease_factor=ease,
    )


def practice_keeps_schedule(state: Optional[ReviewState], practice: bool, now: datetime) -> bool:
    """Whether a rating should leave the SRS schedule untouched.

    Practice mode lets users drill words that aren't due yet. Rescheduling those
    from a cram session would distort the real schedule (e.g. a "Perfect" on a
    word due tomorrow would push it out by weeks), so such ratings are only
    logged. Words that are new or already due are scheduled normally either way.
    """
    if not practice or state is None or state.next_review is None:
        return False
    return as_utc(state.next_review) > now


def resolve_timezone(name: Optional[str]) -> ZoneInfo:
    try:
        return ZoneInfo(name) if name else ZoneInfo("UTC")
    except (ZoneInfoNotFoundError, ValueError):
        return ZoneInfo("UTC")


def get_daily_review_counts(
    db: Session, user_id, tz: ZoneInfo, days: int = 7, now: Optional[datetime] = None
) -> List[dict]:
    """Review counts per calendar day in the user's timezone, oldest first, zero-filled.

    Bucketed in Python rather than SQL: reviewed_at is stored as naive UTC and
    SQLite (tests) has no timezone support. A week of review timestamps is small.
    """
    now = now or datetime.now(timezone.utc)
    today: date = now.astimezone(tz).date()
    start_day = today - timedelta(days=days - 1)
    # Local midnight of the first day, expressed in UTC (naive, like the column).
    window_start = datetime.combine(start_day, datetime.min.time(), tzinfo=tz).astimezone(timezone.utc)

    rows = (
        db.query(ReviewLog.reviewed_at)
        .join(Folder, ReviewLog.folder_id == Folder.id)
        .filter(Folder.user_id == user_id, ReviewLog.reviewed_at >= window_start.replace(tzinfo=None))
        .all()
    )
    counts = {start_day + timedelta(days=i): 0 for i in range(days)}
    for (reviewed_at,) in rows:
        local_day = as_utc(reviewed_at).astimezone(tz).date()
        if local_day in counts:
            counts[local_day] += 1
    return [{"date": d.isoformat(), "count": c} for d, c in counts.items()]


def get_next_word_for_review(db: Session, folder_id: int, force: bool = False):
    """
    Selects the next word for review.
    If force is False: only returns words whose 'next_review' is in the past.
    If force is True: returns any word in the folder, prioritizing those not reviewed recently.
    """
    now = datetime.now(timezone.utc)

    query = (
        db.query(Word)
        .options(joinedload(Word.translations))
        .join(word_folder, word_folder.c.word_id == Word.id)
        .outerjoin(ReviewState, (ReviewState.word_id == Word.id) & (ReviewState.folder_id == folder_id))
        .filter(word_folder.c.folder_id == folder_id)
    )

    if not force:
        # Scheduled reviews
        query = query.filter(or_(ReviewState.score == 0, ReviewState.score == None, ReviewState.next_review <= now))
        order_by = [
            # Prioritize new words
            case((or_(ReviewState.score == 0, ReviewState.score == None), 0), else_=1),
            # Sort by overdue status
            ReviewState.next_review.asc(),
            func.random(),
        ]
    else:
        # On-demand practice
        order_by = [
            case((ReviewState.last_reviewed == None, 0), else_=1),
            ReviewState.last_reviewed.asc(),
            func.random(),
        ]

    due_word = query.order_by(*order_by).first()

    return due_word
