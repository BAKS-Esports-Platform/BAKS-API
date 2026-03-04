import { INTEGRITY_CONSTANTS } from '../@const/grade-ticket.const';
import {
  ReportPriority,
  ReportGuardEntity,
} from '../entities/report_guard.entity';

/**
 * Represents the calculated integrity result for a user.
 */
interface UserIntegrity {
  user_id: number;
  totalReports: number;
  reportedCount: number;
  integrityPoints: number;
}

/**
 * Processes the given reports and returns an array of integrity results per user.
 *
 * @param reports - The list of ReportGuardEntity objects representing the reports.
 * @returns Array of UserIntegrity, representing integrity calculations for each user.
 */
export function calculateUserIntegrity(
  reports: ReportGuardEntity[],
): UserIntegrity[] {
  const userReportsMap = groupReportsByUserId(reports);

  return calculateIntegrityForUsers(userReportsMap);
}

/**
 * Groups the given reports by both `user_id` (the reporter) and `ticket.user_id` (the reported user).
 *
 * @param reports - The list of reports to group.
 * @returns A map where the key is the user_id and the value is an array of their associated reports.
 */
function groupReportsByUserId(
  reports: ReportGuardEntity[],
): Record<number, ReportGuardEntity[]> {
  return reports.reduce(
    (acc, report) => {
      // Group reports by the reporter (user_id)
      if (!acc[report.user_id]) {
        acc[report.user_id] = [];
      }
      acc[report.user_id].push(report);

      // Group reports by the reported user (ticket.user_id)
      const reportedUserId = report.ticket?.user_id;
      if (reportedUserId) {
        if (!acc[reportedUserId]) {
          acc[reportedUserId] = [];
        }
        acc[reportedUserId].push(report);
      }

      return acc;
    },
    {} as Record<number, ReportGuardEntity[]>,
  );
}

/**
 * Calculates integrity points for each user based on their reports.
 *
 * @param userReportsMap - A map of user reports where the key is the user_id and the value is an array of reports.
 * @returns An array of UserIntegrity objects representing the calculated integrity for each user.
 */
function calculateIntegrityForUsers(
  userReportsMap: Record<number, ReportGuardEntity[]>,
): UserIntegrity[] {
  return Object.entries(userReportsMap).map(([userId, userReports]) => {
    const totalReports = countTotalReports(userReports, Number(userId));
    const reportedCount = countReportedTimes(userReports, Number(userId));

    // Calculate integrity points based on K_FACTOR for reports made by the user
    let integrityPoints = calculateKFactorPoints(userReports, Number(userId));

    // Apply R_FACTOR points based on the number of times the user was reported
    integrityPoints += calculateRFactorPoints(reportedCount);

    // Apply S_FACTOR points based on point scaling
    integrityPoints = Math.round(
      integrityPoints / INTEGRITY_CONSTANTS.S_FACTOR,
    );

    return {
      user_id: Number(userId),
      totalReports,
      reportedCount,
      integrityPoints,
    };
  });
}

/**
 * Counts the total number of reports made by the user.
 *
 * @param reports - Array of reports.
 * @param userId - The user_id to filter by.
 * @returns The count of reports made by the user.
 */
function countTotalReports(
  reports: ReportGuardEntity[],
  userId: number,
): number {
  return reports.filter((report) => report.user_id === userId).length;
}

/**
 * Counts how many times the user was reported (`ticket.user_id`).
 *
 * @param reports - Array of reports.
 * @param userId - The user_id to count how many times they were reported.
 * @returns The count of times the user was reported.
 */
function countReportedTimes(
  reports: ReportGuardEntity[],
  userId: number,
): number {
  return reports.filter((report) => report.ticket?.user_id === userId).length;
}

/**
 * Calculates the integrity points based on the K_FACTOR and M_FACTOR for reports made by the user.
 *
 * @param reports - Array of reports.
 * @param userId - The user_id to filter by.
 * @returns The integrity points accumulated from the user's reports.
 */
function calculateKFactorPoints(
  reports: ReportGuardEntity[],
  userId: number,
): number {
  return reports.reduce((points, report) => {
    if (report.user_id === userId) {
      let kFactor =
        INTEGRITY_CONSTANTS.K_FACTOR[report.priority as ReportPriority];
      if (report.confirmed) {
        kFactor *= INTEGRITY_CONSTANTS.M_FACTOR; // Multiply K_FACTOR by M_FACTOR if confirmed
      }
      points += kFactor;
    }
    return points;
  }, 0);
}

/**
 * Calculates the integrity points based on the R_FACTOR and the number of times the user was reported.
 *
 * @param reportedCount - The number of times the user was reported.
 * @returns The corresponding points from the R_FACTOR.
 */
function calculateRFactorPoints(reportedCount: number): number {
  const rFactorEntry = Object.values(INTEGRITY_CONSTANTS.R_FACTOR).find(
    (factor) => reportedCount >= factor.min && reportedCount <= factor.max,
  );
  return rFactorEntry ? rFactorEntry.points : 0;
}
