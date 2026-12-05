import { initialData } from "../data/initialData";

const STORAGE_KEY = "smartupi1";

export const loadData = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    return saved
      ? JSON.parse(saved)
      : initialData;
  } catch (error) {
    console.error("Unable to load saved data:", error);
    return initialData;
  }
};

export const saveData = (data) => {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(data)
    );
  } catch (error) {
    console.error("Unable to save data:", error);
  }
};

export const resetData = () => {
  localStorage.removeItem(STORAGE_KEY);
  return initialData;
};
