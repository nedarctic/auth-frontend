"use client";

import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { useState, useTransition } from "react";

import { Field, FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "./ui/label";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export function AddBookDialog() {
    const router = useRouter();
    const [isPending, startTransition] = useTransition();
    const [open, setOpen] = useState(false);

    const handleSubmit = (e: React.SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();

        const formData = new FormData(e.currentTarget);

        startTransition(async () => {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/books`, {
                method: 'POST',
                credentials: 'include',
                body: formData,
            });

            if (res.ok) {
                toast.success("Book added!", {
                    description: "Book has been successfully added",
                });
                setOpen(false);
                router.refresh();
            } else {
                toast.error("Adding book failed", {
                    description: res.statusText ?? "Something went wrong.",
                });
            }
        });
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="outline">Add new book</Button>
            </DialogTrigger>

            <DialogContent className="sm:max-w-md">
                <form onSubmit={handleSubmit}>
                    <DialogHeader>
                        <DialogTitle>Add new book</DialogTitle>
                        <DialogDescription>
                            Create a new book.
                        </DialogDescription>
                    </DialogHeader>

                    <FieldGroup className="space-y-4 py-4">
                        <Field>
                            <Label htmlFor="title">Title</Label>
                            <Input
                                id="title"
                                name="title"
                                placeholder="Title"
                            />
                        </Field>

                        <Field>
                            <Label htmlFor="designation">Description</Label>
                            <Input
                                id="description"
                                name="description"
                                placeholder="Description"
                            />
                        </Field>

                        <Field>
                            <Label htmlFor="image">Image</Label>
                            <Input
                                id="image"
                                type="file"
                                name="image"
                                accept="image/png, image/jpeg"
                            />
                        </Field>
                    </FieldGroup>

                    <DialogFooter>
                        <DialogClose asChild>
                            <Button variant="outline" type="button">
                                Cancel
                            </Button>
                        </DialogClose>

                        <Button type="submit" disabled={isPending}>
                            {isPending ? "Adding..." : "Add book"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}