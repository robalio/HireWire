import json
import os
from pathlib import Path
from typing import Any, Dict, List, Optional, Set

from dotenv import load_dotenv, find_dotenv
from sqlalchemy import MetaData, Table, create_engine, select, insert, update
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


def get_required_env(name: str) -> str:
    value = os.getenv(name)
    if not value:
        raise RuntimeError(f"Missing required environment variable: {name}")
    return value


def create_db_engine() -> Engine:
    host = get_env("DB_HOST", "127.0.0.1")
    port = int(get_env("DB_PORT", "3306") or 3306)
    user = get_env("DB_USER", "root")
    password = get_env("DB_PASSWORD", "")
    database = get_env("DB_NAME", "job_board")

    # Use PyMySQL driver
    url = f"mysql+pymysql://{user}:{password}@{host}:{port}/{database}"
    engine = create_engine(url, pool_pre_ping=True, future=True)
    return engine


def read_employers(json_path: Path) -> List[Dict[str, Any]]:
    if not json_path.exists():
        raise FileNotFoundError(f"Employer JSON not found: {json_path}")
    with json_path.open("r", encoding="utf-8") as f:
        data = json.load(f)
        if not isinstance(data, list):
            raise ValueError("Expected employer.json to contain a list of employer objects")
        return data


def upsert_employers(engine: Engine, employers: List[Dict[str, Any]]) -> Dict[str, int]:
    metadata = MetaData()
    employer_table = Table("employer", metadata, autoload_with=engine)

    # Fetch existing employer names to avoid duplicate inserts
    existing_names: Set[str] = set()
    with engine.connect() as conn:
        result = conn.execute(select(employer_table.c.name))
        existing_names = {row[0] for row in result if isinstance(row[0], str)}

    to_insert: List[Dict[str, Any]] = []
    to_update: List[Dict[str, Any]] = []

    for e in employers:
        name = e.get("employer")
        if not isinstance(name, str) or not name.strip():
            continue
        name_clean = name.strip()

        row = {
            "name": name_clean,
            "industry": (e.get("industry") or None),
            "country": (e.get("country") or None),
            "state": (e.get("state") or None),
            "city": (e.get("city") or None),
        }

        if name_clean in existing_names:
            to_update.append(row)
        else:
            to_insert.append(row)

    inserted, updated = 0, 0
    with engine.begin() as conn:
        if to_insert:
            conn.execute(insert(employer_table), to_insert)
            inserted = len(to_insert)

        # For updates, update by name
        for row in to_update:
            stmt = (
                update(employer_table)
                .where(employer_table.c.name == row["name"])
                .values(
                    industry=row["industry"],
                    country=row["country"],
                    state=row["state"],
                    city=row["city"],
                )
            )
            conn.execute(stmt)
        updated = len(to_update)

    return {"inserted": inserted, "updated": updated}


def main() -> None:
    load_environment()
    engine = create_db_engine()
    scripts_dir = Path(__file__).resolve().parent
    employers = read_employers(scripts_dir / "employer.json")
    result = upsert_employers(engine, employers)
    print(f"Inserted: {result['inserted']}, Updated: {result['updated']}")


if __name__ == "__main__":
    main()


