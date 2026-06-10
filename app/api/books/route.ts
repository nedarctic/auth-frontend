import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/route";
import { redirect } from "next/navigation";
import { NextRequest, NextResponse } from "next/server";
import z from 'zod';

export async function POST(req: NextRequest) {
    const session = await getServerSession(authOptions);

    if (!session) {
        redirect('/login');
    }

    const { accessToken } = session;

    try {
        const formData = await req.formData();

        const createBookSchema = z.object({
            title: z.string().min(1, 'Title is required'),
            description: z.string().min(1, 'Description is required'),
            image: z.instanceof(File)
                .refine(file => file.size > 0, { message: 'Image is required' })
                .refine(file => file.size <= 5 * 1024 * 1024, { message: "Max size is 5MB" })
                .refine(file => ['image/png', 'image/jpeg'].includes(file.type), { message: "Only PNG and JPEG types allowed" })
        });

        const parsedData = createBookSchema.safeParse({
            title: formData.get('title'),
            description: formData.get('description'),
            image: formData.get('image'),
        })

        if (!parsedData.success) {
            return NextResponse.json({
                success: false,
                error: parsedData.error.message || 'Validation error'
            }, { status: 400 })
        }

        const res = await fetch(`${process.env.NEST_API_URL}/books`, {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${accessToken}`
            },
            body: formData,
        })

        if (!res.ok) {
            return NextResponse.json({
                success: false,
                error: res.statusText || 'Backend request error'
            }, { status: res.status });
        }

        const data = await res.json();

        return NextResponse.json({
            success: true,
            data
        })
    } catch (error) {
        return NextResponse.json({
            success: false,
            error: error instanceof Error ?
                error.message :
                String(error)
        }, { status: 500 })
    }
}