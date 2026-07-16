import { PrismaClient } from '@prisma/client';
import { S3Client, ListBucketsCommand } from '@aws-sdk/client-s3';

async function testDatabase() {
  console.log('Testing Database Connection...');
  if (!process.env.DATABASE_URL) {
    console.error('❌ DATABASE_URL is not set in environment.');
    return false;
  }
  
  const prisma = new PrismaClient();
  try {
    await prisma.$connect();
    console.log('✅ Database connected successfully!');
    return true;
  } catch (error) {
    console.error('❌ Database connection failed:', error);
    return false;
  } finally {
    await prisma.$disconnect();
  }
}

async function testR2() {
  console.log('\nTesting Cloudflare R2 Connection...');
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
  const accessKeyId = process.env.CLOUDFLARE_R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY;
  const bucketName = process.env.CLOUDFLARE_R2_BUCKET_NAME;

  if (!accountId || !accessKeyId || !secretAccessKey) {
    console.error('❌ Cloudflare R2 credentials (ACCOUNT_ID, ACCESS_KEY_ID, SECRET_ACCESS_KEY) are not fully set.');
    return false;
  }

  const s3 = new S3Client({
    region: 'auto',
    endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId,
      secretAccessKey,
    },
  });

  try {
    if (!bucketName) {
      console.warn('⚠️ CLOUDFLARE_R2_BUCKET_NAME is not set, skipping bucket check.');
      return true;
    }

    // Try checking if the specific bucket exists and is accessible
    // We use HeadBucket because bucket-scoped tokens don't have ListBuckets permission
    const { HeadBucketCommand } = require('@aws-sdk/client-s3');
    await s3.send(new HeadBucketCommand({ Bucket: bucketName }));
    console.log(`✅ Cloudflare R2 connected successfully! Bucket "${bucketName}" is accessible!`);
    
    return true;
  } catch (error: any) {
    console.error('❌ Cloudflare R2 connection failed for bucket:', bucketName);
    console.error(error.name === 'NotFound' ? 'Bucket not found' : error.message);
    return false;
  }
}

async function testOtherConfig() {
  console.log('\nTesting Other Environment Variables...');
  let success = true;
  
  if (!process.env.BETTER_AUTH_SECRET) {
    console.warn('⚠️ BETTER_AUTH_SECRET is not set.');
    success = false;
  } else {
    console.log('✅ BETTER_AUTH_SECRET is set.');
  }

  if (!process.env.NEXT_PUBLIC_APP_URL) {
    console.warn('⚠️ NEXT_PUBLIC_APP_URL is not set.');
    success = false;
  } else {
    console.log('✅ NEXT_PUBLIC_APP_URL is set.');
  }

  return success;
}

async function main() {
  console.log('Starting Environment Credentials Test...\n');
  
  const dbSuccess = await testDatabase();
  const r2Success = await testR2();
  const othersSuccess = await testOtherConfig();

  if (dbSuccess && r2Success) {
    console.log('\n🎉 Critical tests passed successfully!');
  } else {
    console.log('\n⚠️ Some critical tests failed. Please check the logs above and update your .env file.');
    process.exit(1);
  }
}

main().catch(console.error);
