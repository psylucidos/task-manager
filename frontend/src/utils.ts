const TIMEZONE = 10; // GMT+10

export function getTimezoneCurrentDate(): Date {
  let nowDateWithTimezone: Date = new Date();
  nowDateWithTimezone.setHours(nowDateWithTimezone.getHours() + TIMEZONE);
  return new Date(nowDateWithTimezone.toISOString().split('T')[0]);
}

export function dateToISODate(date: Date): string {
  return date.toISOString().split('T')[0];
}