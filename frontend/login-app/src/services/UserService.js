// simulate backend database for now
let sampleUsers = [
  { id: 1, username: "admin", firstName: "Admin", lastName: "User" },
  { id: 2, username: "test", firstName: "Test", lastName: "User" },
];

// mimic async API calls (like fetch or axios)
export function getAllUsers() {
  return Promise.resolve(sampleUsers);
}

export function addUser(newUser) {
  const usernameTaken = sampleUsers.some((u) => u.username === newUser.username);
  if (usernameTaken) {
    return Promise.reject(new Error("Username already in use"));
  }
  const userWithId = { id: Date.now(), ...newUser };
  sampleUsers.push(userWithId);
  return Promise.resolve(userWithId);
}
