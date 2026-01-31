// Test script to create sample comments
// Run with: npx tsx test-comments.js

const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function createSampleComments() {
  try {
    console.log('Creating sample comments...');

    // First, let's get or create a blog
    let blog = await prisma.blog.findFirst({
      where: { status: 'published' }
    });

    if (!blog) {
      // Create a sample blog if none exists
      const user = await prisma.user.findFirst({
        where: { role: 'admin' }
      });

      if (!user) {
        console.log('No admin user found. Please create an admin user first.');
        return;
      }

      blog = await prisma.blog.create({
        data: {
          title: 'Sample Blog Post for Comment Testing',
          slug: 'sample-blog-post-for-comment-testing',
          excerpt: 'This is a sample blog post created to test the comment functionality.',
          content: JSON.stringify([
            {
              type: 'paragraph',
              content: 'This is a sample blog post created specifically for testing the comment functionality. Users can leave comments on this post.'
            }
          ]),
          status: 'published',
          authorId: user.id,
          publishedAt: new Date(),
        }
      });

      console.log('Created sample blog:', blog.title);
    }

    // Create sample comments
    const sampleComments = [
      {
        content: 'Great article! I learned a lot from this post. Thanks for sharing!',
        status: 'approved',
      },
      {
        content: 'This is very helpful. Could you write more about this topic?',
        status: 'approved',
      },
      {
        content: 'Spam comment that should be rejected.',
        status: 'rejected',
      },
      {
        content: 'This comment is waiting for approval from the moderator.',
        status: 'pending',
      },
      {
        content: 'I have a different perspective on this topic. What do you think about...?',
        status: 'pending',
      },
    ];

    for (const commentData of sampleComments) {
      await prisma.blogComment.create({
        data: {
          blogId: blog.id,
          content: commentData.content,
          status: commentData.status,
          userId: null, // Anonymous comment
        }
      });
    }

    console.log('Sample comments created successfully!');
    console.log(`Blog ID: ${blog.id}`);
    console.log(`Blog Slug: ${blog.slug}`);
    console.log('You can now test the comment functionality.');

  } catch (error) {
    console.error('Error creating sample comments:', error);
  } finally {
    await prisma.$disconnect();
  }
}

createSampleComments();