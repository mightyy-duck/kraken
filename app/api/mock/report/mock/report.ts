// 1. Updated imports to use specific types from tables.types.ts
import { faker } from "@faker-js/faker";

import { CellData, TableRowData } from "@/@types/tables.types";

// 2. Define data types for clarity
// We extend TableRowData to ensure _uuid is included and
// all other properties are compatible with CellData.
interface DataItem extends TableRowData {
  id: number;
  name: string;
  email: string;
  normal: string;
  Link: string;
  button: "Execute";
  // Use CellData (from tables.types.ts) instead of the undefined AnyDataStruct
  object: CellData;
  status_dot: "Online" | "Offline" | null | undefined | string;
  status_chip:
    | "Open"
    | "Filled"
    | "Rejected"
    | "Partially Filled"
    | null
    | undefined
    | string;
  status_tag:
    | "Info"
    | "Success"
    | "Warning"
    | "Undefined"
    | "Failed"
    | null
    | undefined
    | string;
}

// 3. Create a function to randomize complex data for the 'object' field
// This function's return type is compatible with CellData
const MAXIMUM_DEPTH = 5; // for randomization

function createRandomObject(
  depth = faker.number.int({ min: 1, max: MAXIMUM_DEPTH }),
  max = MAXIMUM_DEPTH,
): CellData {
  // Base case: If depth budget is spent, return a simple value to stop recursion
  if (depth >= max) {
    return faker.lorem.word();
  }
  const generators = [
    () => "",
    () => [""],
    () => "null",
    () => ["null"],
    () => null,
    () => undefined,
    () => faker.lorem.words({ min: 3, max: 5 }).split(" "),
    () => {
      const keyCount = faker.number.int({ min: 1, max: 3 });
      const entries = Array.from({ length: keyCount }, () => [
        faker.lorem.word(),
        // We pass depth - 1 to the next level
        createRandomObject(depth + 1),
      ]);

      return Object.fromEntries(entries);
    },
    () =>
      Array.from({ length: faker.number.int({ min: 1, max: 5 }) }, () => {
        // 1. Decide how many keys this specific object will have (1 to 5)
        const keyCount = faker.number.int({ min: 1, max: 5 });

        // 2. Create that many random key-value pairs
        const randomEntries = Array.from({ length: keyCount }, () => [
          faker.lorem.word(), // Random Key (e.g., "cupiditate")
          createRandomObject(depth + 1),
        ]);

        // 3. Convert pairs into a real object
        return Object.fromEntries(randomEntries);
      }),
    () => ({ userId: faker.number.int(), title: faker.lorem.sentence() }),
    () =>
      JSON.stringify({
        userId: faker.number.int(),
        title: faker.lorem.words(),
      }),
  ];

  return faker.helpers.arrayElement(generators)();
}

const MAX_AMOUNT = 100_000;
const PAD_LENGTH = MAX_AMOUNT.toString().length;

// Data generation (The "Database")
export const mockReports: DataItem[] = Array.from(
  { length: MAX_AMOUNT },
  () => {
    return {
      // Use faker.string.uuid() to generate a real unique ID
      _uuid: faker.string.uuid(),
      id: faker.number.int({ min: 1, max: MAX_AMOUNT }),
      name: faker.person.fullName(),
      email: faker.internet.email(),
      normal: faker.person.jobTitle(),
      Link: faker.word.noun(),
      button: "Execute",
      object: createRandomObject(), // Call the random object function
      status_dot: faker.helpers.arrayElement([
        "Online",
        "Offline",
        null,
        undefined,
        "",
      ]),
      status_chip: faker.helpers.arrayElement([
        "Open",
        "Filled",
        "Rejected",
        "Partially Filled",
        "Failed",
        "Info",
      ]),
      status_tag: faker.helpers.arrayElement([
        "Info",
        "Success",
        "Warning",
        "Undefined",
        "Failed",
        null,
        undefined,
        "",
      ]),
    };
  },
).map((item, idx) => {
  const displayId = idx + 1;

  return {
    ...item,
    id: displayId,
    _uuid: `${displayId.toString().padStart(PAD_LENGTH, "0")}-${faker.string.uuid()}`,
    object2: item.object,
    object_render: { data: item.object, max_depth: MAXIMUM_DEPTH },
  } as DataItem;
});
