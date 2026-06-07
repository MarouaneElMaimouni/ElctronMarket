import { CronJob } from 'cron';
import { cleanupJob } from './cleanup.job';
import { backupJob } from './backup.job';
import { notificationsJob } from './notifications.job';
import { logger } from '../utils/logger';

const jobs: CronJob[] = [];

export function startJobs(): void {
  const cleanup = new CronJob('0 3 * * 0', async () => {
    logger.info('Running cleanup job...');
    await cleanupJob();
  });

  const backup = new CronJob('0 4 * * *', async () => {
    logger.info('Running backup job...');
    await backupJob();
  });

  const notifications = new CronJob('*/30 * * * *', async () => {
    logger.info('Running notifications job...');
    await notificationsJob();
  });

  jobs.push(cleanup, backup, notifications);
  cleanup.start();
  backup.start();
  notifications.start();

  logger.info(`Started ${jobs.length} cron jobs`);
}

export function stopJobs(): void {
  jobs.forEach((job) => job.stop());
  logger.info('Stopped all cron jobs');
}
