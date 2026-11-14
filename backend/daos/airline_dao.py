"""DAO for table `airline`."""
from sqlalchemy import text


def list_all(conn):
    sql = '''
        SELECT name
        FROM airline
        ORDER BY name
    '''
    rows = conn.execute(text(sql))
    return [r["name"] for r in rows.mappings()]


def exists(conn, name: str) -> bool:
    sql = '''
        SELECT name
        FROM airline
        WHERE name = :name
    '''
    row = conn.execute(text(sql), {"name": name}).first()
    return row is not None
