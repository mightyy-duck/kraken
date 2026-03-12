import { type PageQuery } from "@/@types/tables.types";

export async function fetchUsers(query: PageQuery) {
  const params = new URLSearchParams({
    page: String(query.page),
    pageSize: String(query.pageSize),
    sortBy: query.sort?.column ?? "",
    order: query.sort?.direction ?? "",
  });

  const res = await fetch(`/api/users?${params.toString()}`);

  return res.json();
}
