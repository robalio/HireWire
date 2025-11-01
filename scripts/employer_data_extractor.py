import json
from collections import Counter, defaultdict
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple


def read_jobs(jobs_path: Path) -> List[Dict[str, Any]]:
    if not jobs_path.exists():
        raise FileNotFoundError(f"Jobs file not found: {jobs_path}")
    with jobs_path.open("r", encoding="utf-8") as f:
        data = json.load(f)
        if not isinstance(data, list):
            raise ValueError("Expected jobs.json to contain a list of job objects")
        return data


def normalize_employer_name(name: str) -> str:
    return name.strip().lower()


def aggregate_employers(jobs: List[Dict[str, Any]]) -> List[Dict[str, Optional[str]]]:
    # Aggregation structure per employer
    employer_to_display: Dict[str, str] = {}
    employer_to_industry: Dict[str, Counter] = defaultdict(Counter)
    employer_to_location: Dict[str, Counter] = defaultdict(Counter)

    for job in jobs:
        employer = job.get("employer")
        if not employer or not isinstance(employer, str) or not employer.strip():
            continue

        norm_name = normalize_employer_name(employer)
        if norm_name not in employer_to_display:
            employer_to_display[norm_name] = employer.strip()

        # Count industry occurrences when available
        industry = job.get("industry")
        if isinstance(industry, str) and industry.strip():
            employer_to_industry[norm_name][industry.strip()] += 1

        # Count location triple occurrences (country, state, city)
        country = job.get("country") if isinstance(job.get("country"), str) else None
        state = job.get("state") if isinstance(job.get("state"), str) else None
        city = job.get("city") if isinstance(job.get("city"), str) else None
        # Only consider a location if at least country is present
        if country:
            loc_key: Tuple[Optional[str], Optional[str], Optional[str]] = (
                country.strip(),
                state.strip() if state else None,
                city.strip() if city else None,
            )
            employer_to_location[norm_name][loc_key] += 1

    # Build final list choosing the most common industry and location per employer
    employers: List[Dict[str, Optional[str]]] = []
    for norm_name, display_name in employer_to_display.items():
        industry_counter = employer_to_industry.get(norm_name, Counter())
        location_counter = employer_to_location.get(norm_name, Counter())

        top_industry: Optional[str] = None
        if industry_counter:
            top_industry = industry_counter.most_common(1)[0][0]

        top_country: Optional[str] = None
        top_state: Optional[str] = None
        top_city: Optional[str] = None
        if location_counter:
            (top_country, top_state, top_city), _ = location_counter.most_common(1)[0]

        employers.append(
            {
                "employer": display_name,
                "industry": top_industry,
                "country": top_country,
                "state": top_state,
                "city": top_city,
            }
        )

    # Sort for stable output
    employers.sort(key=lambda e: (e["employer"] or "").lower())
    return employers


def write_employers(out_path: Path, employers: List[Dict[str, Optional[str]]]) -> None:
    with out_path.open("w", encoding="utf-8") as f:
        json.dump(employers, f, ensure_ascii=False, indent=2)


def main() -> None:
    scripts_dir = Path(__file__).resolve().parent
    jobs_path = scripts_dir / "jobs.json"
    out_path = scripts_dir / "employer.json"

    jobs = read_jobs(jobs_path)
    employers = aggregate_employers(jobs)
    write_employers(out_path, employers)
    print(f"Wrote {len(employers)} employers to {out_path}")


if __name__ == "__main__":
    main()


