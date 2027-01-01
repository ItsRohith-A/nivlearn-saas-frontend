import Link from 'next/link';
import React from 'react';
import { getCategories, getCourseLinks } from '@/services/catalog.service';
import NavbarClient from './NavbarClient';
import { Category } from './types';

export * from './types';

interface NavBarProps {
    initialCategories?: Category[];
}

export default async function NavBar(props: NavBarProps = {}) {
    // The menu loads each category's courses in the browser; the directory below needs them in the HTML.
    const [categories, courseLinks] = await Promise.all([props.initialCategories ?? getCategories(), getCourseLinks()]);

    return (
        <>
            {/* Interactive client navbar */}
            <NavbarClient categories={categories} />

            {/* Semantic Server-Side Rendered link directory for SEO crawlers (Googlebot, Bingbot) */}
            <nav aria-label="Course Catalog Directory" className="sr-only">
                <h2>All Programs and Learning Paths</h2>
                <ul>
                    {categories.map((cat) => {
                        const courses = courseLinks.filter((course) => course.categorySlug === cat.slug);
                        return (
                            <li key={cat.slug}>
                                <Link href={`/${cat.slug}`} prefetch={false}>{cat.name}</Link>
                                {courses.length > 0 && (
                                    <ul>
                                        {courses.map((course) => (
                                            <li key={course.slug}>
                                                <Link href={`/${cat.slug}/${course.slug}`} prefetch={false}>{course.name}</Link>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </li>
                        );
                    })}
                </ul>
            </nav>
        </>
    );
}
