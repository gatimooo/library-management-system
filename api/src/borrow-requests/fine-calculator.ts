const MS_PER_DAY = 1000 * 60 * 60 * 24;

/**
 * Pure function: same inputs always give the same output, with no database,
 * clock or framework involved. Any started day late counts as a full day.
 */
export function calculateFine(
  dueDate: Date,
  returnDate: Date,
  ratePerDay = 10,
): number {
  const daysLate = Math.max(
    0,
    Math.ceil((returnDate.getTime() - dueDate.getTime()) / MS_PER_DAY),
  );
  return daysLate * ratePerDay;
}
