from fastapi import APIRouter, HTTPException

from .. import library

router = APIRouter(tags=["papers"])


@router.get("/papers", response_model=list[library.Paper])
def list_papers() -> list[library.Paper]:
    return list(library.iter_papers())


@router.get("/papers/{paper_id}", response_model=library.Paper)
def get_paper(paper_id: str) -> library.Paper:
    paper = library.get_paper(paper_id)
    if paper is None:
        raise HTTPException(404, f"unknown paper: {paper_id}")
    return paper
