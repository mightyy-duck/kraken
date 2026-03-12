import { faker } from "@faker-js/faker";

export type User = {
  id: string;
  name: string;
  email: string;
  age: number;
  createdAt: Date;
};

export const mockUsers: User[] = Array.from({ length: 100_000 }).map(() => ({
  id: faker.string.uuid(),
  name: faker.person.fullName(),
  email: faker.internet.email(),
  age: faker.number.int({ min: 18, max: 65 }),
  createdAt: faker.date.past({ years: 3 }),
}));
