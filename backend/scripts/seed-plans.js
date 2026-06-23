/**
 * Seed default subscription plans into MongoDB.
 * Run once: node scripts/seed-plans.js
 */
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const mongoose = require('mongoose');
const Plan = require('../models/Plan');

const DEFAULT_PLANS = [
  {
    id:          'free',
    name:        'Безкоштовний',
    nameEn:      'Free',
    description: 'Базовий доступ до платформи',
    price:       0,
    currency:    'UAH',
    durationDays: 0, 
    features: [
      'Перегляд подій',
      'Участь у до 3 подіях на місяць',
      'Базовий профіль',
      'Сповіщення',
    ],
    limits: {
      eventsPerMonth:         3,
      maxParticipantsPerEvent: 10,
      canCreatePaidEvents:    false,
      prioritySupport:        false,
    },
    isActive:   true,
    isFeatured: false,
    sortOrder:  0,
  },
  {
    id:          'pro_monthly',
    name:        'Pro (місяць)',
    nameEn:      'Pro Monthly',
    description: 'Повний доступ на 30 днів',
    price:       425,
    currency:    'UAH',
    durationDays: 30,
    features: [
      'Необмежена участь у подіях',
      'Створення до 10 подій на місяць',
      'Пріоритетна підтримка',
      'Розширений профіль',
      'Аналітика подій',
      'Без реклами',
    ],
    limits: {
      eventsPerMonth:         10,
      maxParticipantsPerEvent: -1, 
      canCreatePaidEvents:    true,
      prioritySupport:        true,
    },
    isActive:   true,
    isFeatured: true,
    sortOrder:  1,
  },
  {
    id:          'pro_yearly',
    name:        'Pro (рік)',
    nameEn:      'Pro Yearly',
    description: 'Повний доступ на 365 днів — економія 25%',
    price:       3825, 
    currency:    'UAH',
    durationDays: 365,
    features: [
      'Все з Pro Monthly',
      'Економія 25% у порівнянні з місячним планом',
      'Необмежене створення подій',
      'Ранній доступ до нових функцій',
    ],
    limits: {
      eventsPerMonth:         -1, 
      maxParticipantsPerEvent: -1,
      canCreatePaidEvents:    true,
      prioritySupport:        true,
    },
    isActive:   true,
    isFeatured: false,
    sortOrder:  2,
  },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    let created = 0;
    let skipped = 0;

    for (const planData of DEFAULT_PLANS) {
      const exists = await Plan.findOne({ id: planData.id });
      if (exists) {
        console.log(`  SKIP  — plan "${planData.id}" already exists`);
        skipped++;
      } else {
        await Plan.create(planData);
        console.log(`  CREATE — plan "${planData.id}" (${planData.price} UAH)`);
        created++;
      }
    }

    console.log(`\nDone. Created: ${created}, Skipped: ${skipped}`);
  } catch (err) {
    console.error('Seed error:', err.message);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
  }
}

seed();
