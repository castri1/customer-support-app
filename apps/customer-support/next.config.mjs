/** @type {import('next').NextConfig} */
const nextConfig = {
	typescript: {
		ignoreBuildErrors: true,
	},
	transpilePackages: ["@customer-support/backend"],
}

export default nextConfig
