from dataclasses import dataclass
from datetime import datetime, timedelta, timezone
from typing import Optional

from sqlalchemy import case, func, or_
from sqlalchemy.orm import Session, joinedload

from app.models.domain import ReviewState, Word, word_folder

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
