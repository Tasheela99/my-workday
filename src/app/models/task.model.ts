export interface Task {
  id?: string;
  title: string;
  description?: string; // Optional field for backward compatibility
  date: Date;
  startTime: string;
  endTime: string;
  userId: string;
  isHoliday?: boolean;
  holidayType?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface User {
  uid: string;
  email: string;
  displayName?: string;
}
