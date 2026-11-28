import { prisma } from "@/prisma/prisma-client";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
    try {
        const userCode = req.nextUrl.searchParams.get('code');

        if (!userCode) {
            return NextResponse.json({error: 'Код в ссылке не найден'}, { status: 400 });
        }

        const verificationCode = await prisma.verificationCode.findFirst({
                where: {
                    code: userCode,
                },
            }
        );

        if (!verificationCode) {
            return NextResponse.json({error: 'Код в базе данных не найден'}, { status: 400 });
        }

        await prisma.user.update({
            where: {
                id: verificationCode.userId || undefined,
            },
            data: {
                verified: new Date(),
            },
        });

        await prisma.verificationCode.delete({
            where: {
                id: verificationCode.id,
            },
        });

        const host = req.headers.get('x-forwarded-host') ?? req.headers.get('host') ?? process.env.NEXT_PUBLIC_DOMAIN_HOST;
        const proto = req.headers.get('x-forwarded-proto') ?? 'https';
        const baseUrl = process.env.NEXT_PUBLIC_DOMAIN_HOST ?? `${proto}://${host}`;

        return NextResponse.redirect(new URL('/?verified', baseUrl));
        
    } catch (error) {
        console.log('[GET /api/auth/verify] Error', error);
        return NextResponse.json({error: 'Внутренняя ошибка'}, { status: 500 });
    }
}