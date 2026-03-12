type Order = "asc" | "desc";

export interface FindManyArgs<T> {
  orderBy?: Partial<Record<keyof T, Order>>;
  take?: number;
  skip?: number;
}

export function findMany<T extends Record<string, any>>(
  data: T[],
  args: FindManyArgs<T>,
): T[] {
  let result = data;

  // sort
  if (args.orderBy) {
    const [[key, order]] = Object.entries(args.orderBy) as [[keyof T, Order]];

    result = [...result].sort((a, b) => {
      if (a[key] < b[key]) return order === "asc" ? -1 : 1;
      if (a[key] > b[key]) return order === "asc" ? 1 : -1;

      return 0;
    });
  }

  // pagination
  const start = args.skip ?? 0;
  const end = args.take ? start + args.take : undefined;

  return result.slice(start, end);
}
