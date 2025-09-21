from google.cloud import bigquery
from functools import lru_cache

@lru_cache(maxsize=1)
def get_bq_client():
    return bigquery.Client()

def log_skills(uid, skills):
    """Insert skills into BigQuery table."""
    rows = [{"uid": uid, "skill": s} for s in skills]
    errors = get_bq_client().insert_rows_json("your_dataset.skills", rows)
    if errors:
        print(f"[BigQuery] errors: {errors}")

def top_skill_gaps():
    query = """
    SELECT skill, COUNT(*) as count
    FROM `your_dataset.skills`
    GROUP BY skill
    ORDER BY count DESC
    LIMIT 10
    """
    return [dict(row) for row in get_bq_client().query(query).result()]
