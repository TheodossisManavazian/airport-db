"""DAO for table `staff_phone`."""
from sqlalchemy import text


def insert_many(conn, username: str, phone_nums: list[str]) -> None:
    sql = '''
        INSERT INTO staff_phone (username, phone_num)
        VALUES (:username, :phone_num)
    '''
    for phone in phone_nums:
        conn.execute(text(sql), {"username": username, "phone_num": phone})
