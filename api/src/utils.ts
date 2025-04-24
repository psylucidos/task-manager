
export function getLocalizedDate() {
  const localTimeDate = new Date();
  localTimeDate.setUTCHours(localTimeDate.getUTCHours() + parseInt(process.env.TIMEZONE));
  localTimeDate.setUTCHours(0, 0, 0, 0);
  return localTimeDate;
}