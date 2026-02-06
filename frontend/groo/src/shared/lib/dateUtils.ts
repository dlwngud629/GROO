export const calculateAge = (birthDate: string) => {
  const birth = new Date(birthDate);
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return age;
};

export const getCurrentDateInfo = () => {
  const today = new Date();
  const dayNames = ["일", "월", "화", "수", "목", "금", "토"];
  return {
    month: today.getMonth() + 1,
    day: today.getDate(),
    dayName: dayNames[today.getDay()],
  };
};
