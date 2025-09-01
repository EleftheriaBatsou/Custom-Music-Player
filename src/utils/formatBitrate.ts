// Utility function to format bitrate in kbps to human-readable format
export const formatBitrate = (bitrate: number): string => {
  if (!bitrate || bitrate <= 0) return 'Unknown quality';
  
  if (bitrate >= 1000) {
    return `${(bitrate / 1000).toFixed(1)} Mbps`;
  }
  
  return `${bitrate} kbps`;
};

export default formatBitrate;