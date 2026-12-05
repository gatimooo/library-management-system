import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

const book = (
  title: string,
  author: string,
  isbn: string,
  publishedYear: number,
  totalCopies: number,
  genreId: number,
) => ({
  title,
  author,
  isbn,
  publishedYear,
  totalCopies,
  copiesAvailable: totalCopies,
  genreId,
});

async function main() {
  await prisma.booking.deleteMany();
  await prisma.borrowRequest.deleteMany();
  await prisma.review.deleteMany();
  await prisma.book.deleteMany();
  await prisma.genre.deleteMany();
  await prisma.user.deleteMany();
  await prisma.space.deleteMany();

  const fiction = await prisma.genre.create({
    data: { name: 'Fiction', description: 'Novels and short stories' },
  });
  const scifi = await prisma.genre.create({
    data: { name: 'Science Fiction', description: 'Speculative and futuristic fiction' },
  });
  const nonfiction = await prisma.genre.create({
    data: { name: 'Non-Fiction', description: 'Factual and informative works' },
  });
  const fantasy = await prisma.genre.create({
    data: { name: 'Fantasy', description: 'Magic, myth and imagined worlds' },
  });

  await prisma.book.createMany({
    data: [
      book('To Kill a Mockingbird', 'Harper Lee', '9780061120084', 1960, 3, fiction.id),
      book('1984', 'George Orwell', '9780451524935', 1949, 4, fiction.id),
      book('The Great Gatsby', 'F. Scott Fitzgerald', '9780743273565', 1925, 2, fiction.id),
      book('Things Fall Apart', 'Chinua Achebe', '9780385474542', 1958, 3, fiction.id),

      book('Dune', 'Frank Herbert', '9780441013593', 1965, 3, scifi.id),
      book('Neuromancer', 'William Gibson', '9780441569595', 1984, 2, scifi.id),
      book('The Left Hand of Darkness', 'Ursula K. Le Guin', '9780441478125', 1969, 2, scifi.id),
      book('Foundation', 'Isaac Asimov', '9780553293357', 1951, 3, scifi.id),

      book('Sapiens', 'Yuval Noah Harari', '9780062316110', 2011, 5, nonfiction.id),
      book('Educated', 'Tara Westover', '9780399590504', 2018, 2, nonfiction.id),
      book('The Immortal Life of Henrietta Lacks', 'Rebecca Skloot', '9781400052189', 2010, 2, nonfiction.id),
      book('Atomic Habits', 'James Clear', '9780735211292', 2018, 4, nonfiction.id),

      book('The Hobbit', 'J.R.R. Tolkien', '9780547928227', 1937, 4, fantasy.id),
      book("Harry Potter and the Philosopher's Stone", 'J.K. Rowling', '9780747532699', 1997, 5, fantasy.id),
      book('A Wizard of Earthsea', 'Ursula K. Le Guin', '9780547773742', 1968, 2, fantasy.id),
      book('The Name of the Wind', 'Patrick Rothfuss', '9780756404741', 2007, 3, fantasy.id),
    ],
  });

  const patron = await prisma.user.create({
    data: {
      email: 'patron@library.test',
      name: 'Pat Reader',
      password: await bcrypt.hash('Patron123!', 10),
      role: Role.PATRON,
    },
  });
  await prisma.user.create({
    data: {
      email: 'librarian@library.test',
      name: 'Lee Brarian',
      password: await bcrypt.hash('Librarian123!', 10),
      role: Role.LIBRARIAN,
    },
  });

  const dune = await prisma.book.findFirstOrThrow({ where: { title: 'Dune' } });
  await prisma.review.create({
    data: { bookId: dune.id, userId: patron.id, rating: 5, comment: 'A masterpiece.' },
  });

  await prisma.space.createMany({
    data: [
      { name: 'Room A', capacity: 4 },
      { name: 'Room B', capacity: 6 },
      { name: 'Quiet Study Pod', capacity: 1 },
      { name: 'Group Room C', capacity: 10 },
    ],
  });

  console.log('Seed complete: 4 genres, 16 books, 2 users (1 librarian), 1 review, 4 spaces');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
