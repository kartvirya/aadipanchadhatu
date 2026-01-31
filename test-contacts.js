// Test script to create sample contacts
// Run with: node test-contacts.js

const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function createSampleContacts() {
  try {
    console.log('Creating sample contacts...');

    const sampleContacts = [
      {
        name: 'John Smith',
        email: 'john.smith@example.com',
        subject: 'Product Inquiry',
        message: 'Hello, I am interested in your iPhone 15 Pro Max. Could you please provide more details about the warranty and shipping options?',
        status: 'unread',
      },
      {
        name: 'Sarah Johnson',
        email: 'sarah.johnson@example.com',
        subject: 'Order Issue',
        message: 'Hi, I placed an order last week (Order #12345) but haven\'t received a confirmation email. Can you please check the status of my order?',
        status: 'unread',
      },
      {
        name: 'Mike Chen',
        email: 'mike.chen@example.com',
        subject: 'Partnership Opportunity',
        message: 'Good day! I represent a tech accessories company and would like to explore potential partnership opportunities. Could we schedule a call to discuss further?',
        status: 'read',
      },
      {
        name: 'Emily Davis',
        email: 'emily.davis@example.com',
        subject: 'Website Feedback',
        message: 'I love the new design of your website! The user experience is much better now. Keep up the good work!',
        status: 'read',
      },
      {
        name: 'Alex Rodriguez',
        email: 'alex.rodriguez@example.com',
        subject: 'Return Request',
        message: 'I need to return a laptop I purchased last month. It has a manufacturing defect. Please let me know the return process.',
        status: 'archived',
      },
      {
        name: 'Lisa Wang',
        email: 'lisa.wang@example.com',
        subject: 'Bulk Order Discount',
        message: 'Hello, I am interested in placing a bulk order for 50 smartphones for our company. Do you offer any bulk discounts? Please provide a quote.',
        status: 'unread',
      },
    ];

    for (const contactData of sampleContacts) {
      await prisma.contact.create({
        data: contactData
      });
    }

    console.log('Sample contacts created successfully!');
    console.log('You can now test the contact functionality at http://localhost:3000/contact');
    console.log('And manage contacts at http://localhost:3000/admin/contacts');

  } catch (error) {
    console.error('Error creating sample contacts:', error);
  } finally {
    await prisma.$disconnect();
  }
}

createSampleContacts();