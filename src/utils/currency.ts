export const creditsToAED = (credits: string): string | null => {
  const value = Number(credits);
  if (isNaN(value)) return null;
  return (value / 10000).toFixed(2);
};
