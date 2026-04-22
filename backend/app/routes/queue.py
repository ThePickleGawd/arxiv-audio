from fastapi import APIRouter
from pydantic import BaseModel

from .. import library

router = APIRouter(tags=["queue"])


class Queue(BaseModel):
    paper_ids: list[str]


@router.get("/queue", response_model=Queue)
def get_queue() -> Queue:
    return Queue(paper_ids=library.read_queue())


@router.put("/queue", response_model=Queue)
def set_queue(q: Queue) -> Queue:
    library.write_queue(q.paper_ids)
    return q
