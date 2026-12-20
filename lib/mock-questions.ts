// Temporary data until questions come from MongoDB.
export const mockQuestions: Question[] = [
  {
    _id: "1",
    title: "How to learn React?",
    description: "I want to learn React, can anyone help me?",
    tags: [
      { _id: "1", name: "React" },
      { _id: "2", name: "Javascript" },
    ],
    author: {
      _id: "1",
      name: "Duy Anh",
      image: "https://img.freepik.com/premium-vector/avatar-icon0002_750950-43.jpg",
    },
    upvotes: 10,
    answer: 5,
    views: 1000,
    createdAt: new Date("2026-12-01T10:00:00Z"),
  },
  {
    _id: "2",
    title: "Best practices for Node.js error handling?",
    description:
      "What are some recommended ways to handle errors effectively in a Node.js application?",
    tags: [
      { _id: "3", name: "C++" },
      { _id: "4", name: "C" },
      { _id: "5", name: "Node" },
    ],
    author: {
      _id: "2",
      name: "Linh Chi",
      image: "https://img.freepik.com/premium-vector/avatar-icon0002_750950-43.jpg",
    },
    upvotes: 10,
    answer: 5,
    views: 1000,
    createdAt: new Date("2026-12-10T10:00:00Z"),
  },
];

export function findQuestions({ query = "", filter = "" }: { query?: string; filter?: string }) {
  return mockQuestions.filter((question) => {
    const matchesQuery = question.title.toLowerCase().includes(query.toLowerCase());
    const matchesFilter = question.tags.some((tag) =>
      tag.name.toLowerCase().includes(filter.toLowerCase()),
    );
    return matchesQuery && matchesFilter;
  });
}
