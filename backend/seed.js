require('dotenv').config();

const { sequelize, User, Store, Rating } = require('./models');

const DEMO_PASSWORD = 'DemoPass@1';

const owners = [
  ['Amelia Hartwell Benson', 'owner.amelia@demo.local', '14 Orchard Lane, Greenfield'],
  ['Benjamin Carter Wallace', 'owner.benjamin@demo.local', '82 Market Street, Lakeside'],
  ['Charlotte Morgan Ellis', 'owner.charlotte@demo.local', '5 Cedar Avenue, Brookside'],
];

const customers = [
  'Aarav Mehta Srinivasan', 'Ananya Kapoor Iyer', 'Arjun Ramesh Krishnan',
  'Bhavna Patel Deshmukh', 'Devansh Sharma Kulkarni', 'Diya Nair Menon',
  'Ishaan Verma Chatterjee', 'Kavya Reddy Narayanan', 'Kiran Joshi Bhatia',
  'Meera Shah Venkatesh', 'Nikhil Rao Subramaniam', 'Pooja Gupta Mahajan',
  'Rohan Malhotra Bansal', 'Saanvi Jain Choudhary', 'Siddharth Bose Mukherjee',
  'Tanvi Singh Rathore', 'Varun Pillai Namboodiri', 'Zoya Khan Siddiqui',
];

const storeDefinitions = [
  ['Golden Grove Coffee House', 'coffee@goldengrove.demo', '21 Amber Road, Greenfield', 0],
  ['The Saffron Table Bistro', 'bistro@saffrontable.demo', '9 Heritage Square, Greenfield', 0],
  ['Maple and Main Bookstore', 'books@maplemain.demo', '44 Maple Street, Lakeside', 1],
  ['Lakeside Artisan Market', 'market@lakesideartisan.demo', '18 Harbour Walk, Lakeside', 1],
  ['Cedar Lane Wellness Studio', 'wellness@cedarlane.demo', '73 Cedar Avenue, Brookside', 2],
  ['Brookside Fresh Provisions', 'fresh@brookside.demo', '2 Station Road, Brookside', 2],
];

async function findOrCreateUser(name, email, address, role) {
  const [user] = await User.findOrCreate({
    where: { email },
    defaults: { name, email, address, password: DEMO_PASSWORD, role },
  });
  return user;
}

async function seed() {
  await sequelize.authenticate();
  await sequelize.sync();

  const admin = await findOrCreateUser(
    'Demo Platform Administrator',
    'admin@demo.local',
    '100 Platform Avenue, Greenfield',
    'Admin',
  );

  const ownerUsers = await Promise.all(
    owners.map(([name, email, address]) => findOrCreateUser(name, email, address, 'Owner')),
  );

  const normalUsers = await Promise.all(
    customers.map((name, index) => findOrCreateUser(
      `${name} Demo Customer`,
      `user${String(index + 1).padStart(2, '0')}@demo.local`,
      `${index + 11} Demo Residency Road, Greenfield`,
      'Normal',
    )),
  );

  const stores = await Promise.all(storeDefinitions.map(async ([name, email, address, ownerIndex]) => {
    const [store] = await Store.findOrCreate({
      where: { email },
      defaults: { name, email, address, ownerId: ownerUsers[ownerIndex].id },
    });
    return store;
  }));

  let ratingCount = 0;
  for (let userIndex = 0; userIndex < normalUsers.length; userIndex += 1) {
    for (let storeIndex = 0; storeIndex < stores.length; storeIndex += 1) {
      // About two thirds of user/store pairs receive a rating, giving realistic dashboard data.
      if ((userIndex + storeIndex) % 3 !== 0) {
        const [rating, created] = await Rating.findOrCreate({
          where: { userId: normalUsers[userIndex].id, storeId: stores[storeIndex].id },
          defaults: { rating_value: ((userIndex * 2 + storeIndex) % 5) + 1 },
        });
        if (!created) await rating.update({ rating_value: ((userIndex * 2 + storeIndex) % 5) + 1 });
        ratingCount += 1;
      }
    }
  }

  console.log(`Demo data ready: 1 admin (${admin.email}), ${ownerUsers.length} owners, ${normalUsers.length} users, ${stores.length} stores, and ${ratingCount} ratings.`);
  console.log(`All demo accounts use password: ${DEMO_PASSWORD}`);
}

seed()
  .catch((error) => {
    console.error('Demo seed failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => sequelize.close());
