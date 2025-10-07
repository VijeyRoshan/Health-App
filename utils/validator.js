function isNumeric(n) {
  return typeof n === 'number' && !isNaN(n);
}

function validateVitalInput({ heartRate, bp, spo2 }) {
  const errors = {};

  // Heart Rate
  if (!isNumeric(heartRate)) {
    errors.heartRate = 'heartRate must be a number';
  } else if (heartRate < 30 || heartRate > 220) {
    errors.heartRate = 'heartRate must be between 30 and 220 bpm';
  }

  // Blood Pressure format NN/NN or NNN/NNN
  const bpRegex = /^\d{2,3}\/\d{2,3}$/;
  if (typeof bp !== 'string' || !bpRegex.test(bp)) {
    errors.bp = 'bp must be a string in the format "120/80"';
  }

  // SpO2
  if (!isNumeric(spo2)) {
    errors.spo2 = 'spo2 must be a number';
  } else if (spo2 < 0 || spo2 > 100) {
    errors.spo2 = 'spo2 must be between 0 and 100';
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

module.exports = { validateVitalInput };
