import { Link, useMatches } from "react-router-dom";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "../ui/breadcrumb";
import { Fragment } from "react";
import type { BreadcrumbHandle } from "@/types/BreadCrumbTypes";

export default function RouterBreadCrumb() {
    const matches = useMatches();
    const crumbs = matches.filter((match) => (match.handle as BreadcrumbHandle)?.breadcrumb);


    return (
        <Breadcrumb>
            <BreadcrumbList>
            {crumbs.map((match, index) => {
                const handle = match.handle as BreadcrumbHandle
                const label = typeof handle.breadcrumb === "function" ? handle.breadcrumb(match) : handle.breadcrumb;
                const isLast = index === crumbs.length - 1;
                return (
                    <Fragment key={match.pathname}>
                        <BreadcrumbItem>
                            {isLast ? (<BreadcrumbPage>{label}</BreadcrumbPage>) : (<BreadcrumbLink asChild><Link to={match.pathname}>{label}</Link></BreadcrumbLink>)}
                        </BreadcrumbItem>
                        {!isLast && <BreadcrumbSeparator />}
                    </Fragment>
                );
            })}
            </BreadcrumbList>
        </Breadcrumb>
    );
}