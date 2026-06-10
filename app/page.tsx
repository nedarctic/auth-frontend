import { getServerSession } from "next-auth";
import { authOptions } from "./api/auth/[...nextauth]/route";
import { redirect } from "next/navigation";
import Link from "next/link";
import { AddBookDialog } from "@/components/add-book-dialog";


export type Book = {
  id: string;
  title: string;
  description: string;
  createdAt: string;
  updatedAt: string;
}

const getBooks = async (access_token: string): Promise<{ success: boolean; error?: string; data?: Book[] }> => {
  try {
    const res = await fetch(`${process.env.NEST_API_URL}/books`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${access_token}`
      }
    });

    if (!res.ok) {
      return { success: false, error: res.statusText || 'Backend request error' }
    }

    const data = await res.json();
    return { success: true, data }
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : String(error) }
  }
}

export default async function Home() {
  const session = await getServerSession(authOptions);


  if (!session) {
    redirect('/login');
  }

  const { accessToken } = session!;

  const { success, error, data } = await getBooks(accessToken);

  if (!success) {
    console.error('Error fetching books:', error);
  } else {
    console.log('Books data:', data)
  }

  return (
    <div className="flex flex-col p-6 gap-6">
      <div className="flex justify-between">
        <p className="font-extrabold text-xl">Books</p>
        <AddBookDialog />
      </div>
      <ul className="list-disc pl-4 gap-4">
        {data?.map(book =>
        (<li key={book.id}>
          <p className="font-semibold">{book.title}</p>
          <p>{book.description}</p>
        </li>))
        }
      </ul>
    </div>
  )
}