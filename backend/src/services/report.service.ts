export const generateCsvReport = (data: any[]): string => {
  if (data.length === 0) return '';
  const headers = Object.keys(data[0]);
  const rows = data.map(row => 
    headers.map(fieldName => JSON.stringify(row[fieldName] || '')).join(',')
  );
  return [headers.join(','), ...rows].join('\r\n');
};

export const generateJsonReport = (data: any): string => {
  return JSON.stringify(data, null, 2);
};
