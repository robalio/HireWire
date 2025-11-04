import json
import os
import random
from pathlib import Path
from typing import Any, Dict, List, Optional

import requests
from dotenv import load_dotenv, find_dotenv


ADZUNA_ENDPOINT_TEMPLATE = "https://api.adzuna.com/v1/api/jobs/us/search/{}"


def load_environment() -> None:
    dotenv_path = find_dotenv(usecwd=True)
    if dotenv_path:
        load_dotenv(dotenv_path)
    else:
        load_dotenv()


def get_required_env(name: str) -> str:
    value = os.getenv(name)
    if not value:
        raise RuntimeError(f"Missing required environment variable: {name}")
    return value


def choose_pay(record: Dict[str, Any]) -> Optional[float]:
    salary_max = record.get("salary_max")
    salary_min = record.get("salary_min")
    if isinstance(salary_max, (int, float)):
        return round(float(salary_max), 2)
    if isinstance(salary_min, (int, float)):
        return round(float(salary_min), 2)
    return None


def normalize_employment_type(record: Dict[str, Any]) -> Optional[str]:
    contract_time = (record.get("contract_time") or "").lower()
    if contract_time == "full_time":
        return "Full Time"
    if contract_time == "part_time":
        return "Part Time"

    contract_type = (record.get("contract_type") or "").lower()
    if contract_type == "permanent":
        return "Full Time"
    if contract_type == "contract":
        return "Part Time"

    return None


def extract_area_components(record: Dict[str, Any]) -> Dict[str, Optional[str]]:
    loc = record.get("location") or {}
    area = loc.get("area") or []
    if not isinstance(area, list):
        area = []

    country: Optional[str] = None
    state: Optional[str] = None
    city: Optional[str] = None

    if len(area) >= 1:
        country = str(area[0])
    if len(area) >= 2:
        state = str(area[1])
    # Only set city when we have at least 3 levels so it is more specific than state
    if len(area) >= 3:
        city = str(area[-1])

    return {"country": country, "state": state, "city": city}


def map_adzuna_to_job_fields(record: Dict[str, Any]) -> Dict[str, Any]:
    area_components = extract_area_components(record)
    employer_name: Optional[str] = None
    company = record.get("company")
    if isinstance(company, dict):
        employer_name = company.get("display_name") or None
    elif isinstance(company, str):
        employer_name = company
    industry_value: Optional[str] = None
    category = record.get("category")
    if isinstance(category, dict):
        industry_value = category.get("label") or category.get("tag") or None
    elif isinstance(category, str):
        industry_value = category
    return {
        "title": record.get("title") or None,
        "city": area_components.get("city"),
        "state": area_components.get("state"),
        "country": area_components.get("country"),
        "employer": employer_name,
        "industry": industry_value,
        "pay": choose_pay(record),
        "description": record.get("description") or None,
        "employment_type": normalize_employment_type(record),
    }


def fetch_adzuna_jobs(
    app_id: str,
    app_key: str,
    page: int,
    results_per_page: int = 50,
    extra_params: Optional[Dict[str, Any]] = None,
) -> List[Dict[str, Any]]:
    params: Dict[str, Any] = {
        "app_id": app_id,
        "app_key": app_key,
        "results_per_page": results_per_page,
    }
    if extra_params:
        params.update(extra_params)

    url = ADZUNA_ENDPOINT_TEMPLATE.format(page)
    response = requests.get(url, params=params, timeout=30)
    response.raise_for_status()
    payload = response.json()
    results = payload.get("results") or []
    if not isinstance(results, list):
        return []
    return results


def write_json_to_scripts_folder(filename: str, data: Any) -> Path:
    scripts_dir = Path(__file__).resolve().parent
    output_path = scripts_dir / filename
    with output_path.open("w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
    return output_path


def main() -> None:
    load_environment()
    app_id = get_required_env("ADZUNA_APPLICATION_ID")
    app_key = get_required_env("ADZUNA_API_KEY")

    # Target 300 total unique jobs; alternate FT/PT pages to diversify results
    target_total = 300
    per_page = 50
    max_pages = 10  # safety cap

    combined: Dict[str, Dict[str, Any]] = {}
    page = 1
    while len(combined) < target_total and page <= max_pages:
        try:
            ft_records = fetch_adzuna_jobs(
                app_id, app_key, page, results_per_page=per_page, extra_params={"full_time": 1}
            )
            for rec in ft_records:
                rec_id = str(rec.get("id") or f"ft_{page}_{id(rec)}")
                if rec_id not in combined:
                    combined[rec_id] = {"record": rec, "fallback_type": "Full Time"}
        except requests.HTTPError:
            pass

        if len(combined) >= target_total:
            break

        try:
            pt_records = fetch_adzuna_jobs(
                app_id, app_key, page, results_per_page=per_page, extra_params={"part_time": 1}
            )
            for rec in pt_records:
                rec_id = str(rec.get("id") or f"pt_{page}_{id(rec)}")
                if rec_id not in combined:
                    combined[rec_id] = {"record": rec, "fallback_type": "Part Time"}
        except requests.HTTPError:
            pass

        page += 1

    mapped_jobs: List[Dict[str, Any]] = []
    for entry in combined.values():
        mapped = map_adzuna_to_job_fields(entry["record"])
        if mapped.get("employment_type") is None:
            mapped["employment_type"] = entry["fallback_type"]
        mapped_jobs.append(mapped)

    # Shuffle to avoid grouping by type, then trim to exactly 300
    random.shuffle(mapped_jobs)
    if len(mapped_jobs) > target_total:
        mapped_jobs = mapped_jobs[:target_total]

    output_file = write_json_to_scripts_folder("jobs.json", mapped_jobs)
    print(f"Wrote {len(mapped_jobs)} job records to {output_file}")


if __name__ == "__main__":
    main()


