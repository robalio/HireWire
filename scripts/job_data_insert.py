import json
import os
from decimal import Decimal, InvalidOperation, ROUND_HALF_UP
from pathlib import Path
from typing import Any, Dict, List, Optional

from dotenv import load_dotenv, find_dotenv
from sqlalchemy import MetaData, Table, create_engine, insert, select
from sqlalchemy.engine import Engine


def load_environment() -> None:
    dotenv_path = find_dotenv(usecwd=True)
    if dotenv_path:
        load_dotenv(dotenv_path)
    else:
        load_dotenv()


def get_env(name: str, default: Optional[str] = None) -> Optional[str]:
    value = os.getenv(name)
    return value if value is not None else default


def create_db_engine() -> Engine:
    host = get_env("DB_HOST", "127.0.0.1")
    # Default to 3307 to match application.properties (SSH tunnel)
    port = int(get_env("DB_PORT", "3307") or 3307)
    user = get_env("DB_USER", "root")
    password = get_env("DB_PASSWORD", "")
    database = get_env("DB_NAME", "job_board")

    url = f"mysql+pymysql://{user}:{password}@{host}:{port}/{database}"
    return create_engine(url, pool_pre_ping=True, future=True)


def read_jobs(json_path: Path) -> List[Dict[str, Any]]:
    if not json_path.exists():
        raise FileNotFoundError(f"Jobs JSON not found: {json_path}")
    with json_path.open("r", encoding="utf-8") as f:
        data = json.load(f)
        if not isinstance(data, list):
            raise ValueError("Expected jobs.json to contain a list of job objects")
        return data


def to_decimal_two_places(value: Any) -> Optional[Decimal]:
    if value is None:
        return None
    try:
        d = Decimal(str(value))
        return d.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
    except (InvalidOperation, ValueError):
        return None


def map_employment_type(val: Optional[str]) -> Optional[str]:
    if not isinstance(val, str):
        return None
    t = val.strip().lower()
    if t in {"full time", "full-time", "fulltime"}:
        return "Full-time"
    if t in {"part time", "part-time", "parttime"}:
        return "Part-time"
    # Support other enum values if they ever appear
    if t == "contract":
        return "Contract"
    if t == "temporary":
        return "Temporary"
    if t == "internship":
        return "Internship"
    return None


def build_employer_mapping(engine: Engine) -> Dict[str, int]:
    metadata = MetaData()
    employer_table = Table("employer", metadata, autoload_with=engine)
    mapping: Dict[str, int] = {}
    with engine.connect() as conn:
        result = conn.execute(select(employer_table.c.name, employer_table.c.employer_id))
        for name, emp_id in result:
            if isinstance(name, str):
                mapping[name.strip().lower()] = int(emp_id)
    return mapping


def insert_jobs(engine: Engine, jobs: List[Dict[str, Any]]) -> Dict[str, int]:
    metadata = MetaData()
    job_table = Table("job", metadata, autoload_with=engine)
    employer_map = build_employer_mapping(engine)

    to_insert: List[Dict[str, Any]] = []
    skipped_no_employer, skipped_invalid = 0, 0

    for j in jobs:
        employer_name = j.get("employer")
        if not isinstance(employer_name, str) or not employer_name.strip():
            skipped_invalid += 1
            continue
        employer_id = employer_map.get(employer_name.strip().lower())
        if employer_id is None:
            skipped_no_employer += 1
            continue

        title = j.get("title")
        if not isinstance(title, str) or not title.strip():
            skipped_invalid += 1
            continue

        row = {
            "title": title.strip(),
            "country": (j.get("country") or None),
            "state": (j.get("state") or None),
            "city": (j.get("city") or None),
            "pay": to_decimal_two_places(j.get("pay")),
            "description": (j.get("description") or None),
            "employment_type": map_employment_type(j.get("employment_type")),
            "employer_id": employer_id,
        }
        to_insert.append(row)

    inserted = 0
    if to_insert:
        with engine.begin() as conn:
            conn.execute(insert(job_table), to_insert)
            inserted = len(to_insert)

    return {
        "inserted": inserted,
        "skipped_no_employer": skipped_no_employer,
        "skipped_invalid": skipped_invalid,
    }


def main() -> None:
    load_environment()
    engine = create_db_engine()
    scripts_dir = Path(__file__).resolve().parent
    jobs = read_jobs(scripts_dir / "jobs.json")
    result = insert_jobs(engine, jobs)
    print(
        "Inserted: {inserted}, Skipped (no employer): {skipped_no_employer}, Skipped (invalid): {skipped_invalid}".format(
            **result
        )
    )


if __name__ == "__main__":
    main()


