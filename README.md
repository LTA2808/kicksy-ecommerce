This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## KICKSY educational demo

- Copy `.env.example` to `.env.local` and replace its placeholders with your
  Supabase project configuration. Keep `.env.local` local and never commit
  server-only keys or expose them through `NEXT_PUBLIC_*`.
- `/shop` and `/products/[slug]` load fictional listings marked as demo data from Supabase. During local development only, a clearly labeled local sample catalog is used if Supabase is unavailable.
- `/cart` stores product IDs in browser `localStorage`; it does not represent real inventory.
- `/checkout` submits demo customer details to the server-side order endpoint. Do not enter real personal information. No payment is requested or processed.
- `/order-success` is shown only after Supabase confirms saving the demo order. It is not a commercial order.

## Manual Supabase setup

The application does not execute migrations automatically. Apply these files manually in the Supabase Dashboard:

1. Open the `kicksy-db` project, then select **SQL Editor** → **New query**.
2. Open `supabase/migrations/20261202114500_kicksy_catalog_orders.sql` in this repository, copy its contents into the SQL Editor, review it, and run it first. It creates the tables, constraints, RLS policies, and the restricted order-creation function. Treat it as a one-time migration; if SQL Editor reports an existing object or any error, stop and inspect the database before retrying.
3. Open `supabase/seed.sql`, review the fictional sample records, and run it second to insert demo listings. Its inserts do not overwrite existing rows.
4. In **Table Editor**, verify `products`, `product_images`, `orders`, `order_items`, and the private `demo_order_rate_limits` table. Confirm sample records have `is_demo = true` and `is_published = true`.
5. In **Database** → **Policies** (or each table's RLS view), verify RLS is enabled on all five tables. Public reads should be limited to published products and their images; `orders`, `order_items`, and `demo_order_rate_limits` must have no anonymous read policy.
6. To enable server-side demo-order submission, set `SUPABASE_SECRET_KEY` (or `SUPABASE_SERVICE_ROLE_KEY`) in the local application environment. Keep it server-only—never prefix it with `NEXT_PUBLIC_`, commit it, or share its value. Restart the Next.js server after setting it. The existing public URL and publishable key remain public configuration.
7. Deploy behind a trusted proxy that overwrites `x-real-ip` with the connecting client's address. The server stores only an HMAC of that address for shared rate limiting; if the header is absent or invalid, requests share a single rate-limit bucket.

If the migration has not been applied or the server-only key is absent, public catalog loading may use the labeled development fallback, but order submission will not succeed. No SQL has been run automatically by the application.

## Customer authentication configuration

Customer accounts use Supabase Auth only; this feature does not add or change
database tables, RLS policies, Storage policies, or existing orders. The account
page displays the email of the authenticated Supabase user. Guest orders remain
separate and are never associated with an account by matching email addresses.

For the approved non-production demo project:

1. Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_SITE_URL` to the
   local origin (`http://localhost:3000`). Configure a production origin only
   with separate approval.
2. In **Authentication** → **URL Configuration**, set the matching **Site URL**
   and add `http://localhost:3000/auth/callback` to the test project's redirect
   allow list.
3. In **Authentication** → **Providers** → **Email**, disable email
   confirmations for `kicksy-auth-test` so sign-up returns a session and the
   customer can access `/account` immediately. This is a manual test-project
   setting; the app never changes Supabase Auth configuration. Do not apply it
   to Production without separate approval.
4. Password recovery remains email-based and is intentionally not linked from
   the demo login or account pages. If recovery is needed, configure its
   callback URL and email template for the non-production project.
5. Keep `.env.local` private and restart `npm run dev` after changing local
   settings. No Supabase migration is required for the current Auth-only
   account page.

## Thiết lập admin thủ công

Admin dùng Supabase Auth email/password và bảng `public.admin_users`; ứng dụng
không có trang đăng ký, không tự cấp quyền và không cần service-role key cho
trang quản trị. Không nhập thông tin khách hàng thật khi kiểm thử.

1. Trong Supabase Dashboard của dự án `kicksy-db`, mở **SQL Editor** → **New
   query**. Nếu migration catalog/orders Phase 5
   (`supabase/migrations/20261202114500_kicksy_catalog_orders.sql`) chưa được
   áp dụng, hãy rà soát và chạy migration đó trước. Nếu đã chạy rồi, không chạy
   lại; dừng và kiểm tra database nếu trạng thái chưa rõ.
2. Chạy migration admin
   `supabase/migrations/20261202193000_kicksy_admin_dashboard.sql` một lần.
   Không chạy seed để bật admin. Ứng dụng không tự thực thi migration.
3. Trong **Authentication** → **Users**, chủ dự án tạo hoặc mời tài khoản qua
   luồng quản trị. Không tạo tài khoản dùng chung và không gửi mật khẩu qua mã
   nguồn/chat. Bản thân ứng dụng không cung cấp đăng ký admin công khai.
4. Sao chép UUID của đúng tài khoản đã xác minh trong danh sách Auth Users.
   Trong SQL Editor, thay placeholder bằng UUID đó và chạy lệnh gán vai trò
   dưới đây một lần:

   ```sql
   insert into public.admin_users (user_id)
   values ('<AUTH_USER_UUID>');
   ```

   Không cấp quyền bằng email hoặc từ trình duyệt. Nếu UUID đã có trong bảng,
   không chạy lại lệnh insert; để thu hồi quyền, chủ dự án xóa đúng hàng
   `admin_users` tương ứng trong SQL Editor.
5. Trong **Table Editor**, xác nhận `admin_users` chỉ chứa UUID đã được chủ dự
   án gán. Trong **Database** → **Policies**, xác nhận RLS được bật trên bảng
   này và các bảng catalog/orders; policy của `admin_users` chỉ cho user đọc
   assignment của chính họ. Các RPC admin chỉ được gọi bởi role
   `authenticated` và tự kiểm tra membership; không cấp `EXECUTE` cho `anon`
   hoặc `public`.
6. Chạy `npm run dev`, mở `/admin/login` và đăng nhập bằng tài khoản được mời.
   Kiểm tra dashboard có số liệu từ database, thử tạo/chỉnh sửa listing DEMO
   và chuyển trạng thái đơn DEMO. Trong cửa sổ riêng tư đã đăng xuất, xác nhận
   `/admin` chuyển đến login và `/api/admin/orders` cùng các API quản trị từ
   chối truy cập.

Không thay đổi `.env.local` nếu cấu hình hiện có đang dùng được. Các route admin
dùng publishable key cùng session đã xác minh phía server; không đặt
`SUPABASE_SECRET_KEY` hoặc `SUPABASE_SERVICE_ROLE_KEY` cho tính năng admin, và
không bao giờ đưa chúng vào biến `NEXT_PUBLIC_*`.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
