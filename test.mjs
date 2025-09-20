import { faker } from "@faker-js/faker";

const BATCH_SIZE = 100;

export function createRandomUser() {
  return {
    userId: faker.string.uuid(),
    username: faker.internet.username(),
    email: faker.internet.email(),
  };
}

async function updateRandomUser(user) {
  return new Promise((resolve) => {
    setTimeout(() => {
      user.bio = faker.person.bio();
      resolve(user);
    }, 2000); 
  });
}

export const users = faker.helpers.multiple(createRandomUser, { count: 1000 });

for (let i = 0; i < users.length; i += BATCH_SIZE) {
  const batch = users.slice(i, i + BATCH_SIZE);

  console.log(`\n🚀 Processing batch [${i} - ${i + BATCH_SIZE - 1}]...`);

  const results = await Promise.allSettled(
    batch.map((user) => updateRandomUser(user))
  );

  results.forEach((result, idx) => {
    const user = batch[idx];
    if (result.status === "fulfilled") {
      console.log(`✅ Success for ${user.email}:`, result.value.bio);
    } else {
      console.error(`❌ Failed for ${user.email}:`, result.reason);
    }
  });
}
