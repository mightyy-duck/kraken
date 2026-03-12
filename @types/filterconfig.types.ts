// types/filter.ts
export type FilterOperator = {
  value: string;
  label: string;
};

export type FilterRule = {
  id: number; // For React key
  column: string;
  operator: string;
  value: string;
};
