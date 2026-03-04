import { ReportPriority } from '../entities/report_guard.entity';

/**
 * Determines the report priority based on the given value.
 * The thresholds are calculated dynamically based on the number of priorities in the ReportPriority enum.
 *
 * @param value - The numeric value used to determine the priority level.
 * @returns ReportPriority - The determined priority.
 */
export function determineReportPriority(value: number): ReportPriority {
  const minThreshold = 0; // Minimum possible value for the lowest priority.
  const maxThreshold = 200; // Maximum possible value for the highest priority.

  const priorityValues = Object.values(ReportPriority); // Get the enum values as an array.

  // Automatically calculate thresholds based on the number of priorities.
  const thresholds = priorityValues.reduce(
    (acc, priority, index) => {
      const step = (maxThreshold - minThreshold) / (priorityValues.length - 1);
      acc[priority as ReportPriority] = Math.round(minThreshold + step * index);
      return acc;
    },
    {} as Record<ReportPriority, number>,
  );

  const priority = priorityValues
    .reverse()
    .find((priority) => value >= thresholds[priority as ReportPriority]);

  return (priority as ReportPriority) || ReportPriority.low; // Default to 'low' if no match.
}
