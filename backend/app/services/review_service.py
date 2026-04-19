import random
from sqlalchemy.orm import Session
from app.models.domain import Word, ReviewState, word_folder

def get_next_word_for_review(db: Session, folder_id: int):
    # Fetch words and their review states for the folder
    words_data = db.query(Word, ReviewState).join(
        word_folder, word_folder.c.word_id == Word.id
    ).outerjoin(
        ReviewState, 
        (ReviewState.word_id == Word.id) & (ReviewState.folder_id == folder_id)
    ).filter(
        word_folder.c.folder_id == folder_id
    ).all()

    if not words_data:
        return None

    unreviewed = [w for w, state in words_data if state is None or state.score == 0]
    if unreviewed:
        # First review: return words in order (or random unreviewed)
        return unreviewed[0]

    # Weighted random selection for previously reviewed words
    # Score weights: 1->5, 2->4, 3->3, 4->2, 5->1
    weights = []
    pool = []
    
    for word, state in words_data:
        pool.append(word)
        # Calculate weight: 6 - score inverses the 1-5 scale to 5-1 weights
        weight = 6 - state.score if 1 <= state.score <= 5 else 5 
        weights.append(weight)

    # random.choices returns a list, we just want the first item
    selected = random.choices(pool, weights=weights, k=1)
    return selected[0]