import bcrypt from "bcryptjs";

export const hashedPassword = async (password) => {
  const salt = await bcrypt.genSalt(10);
  return await bcrypt.hash(password, salt);
};

export const generateOtp = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};
