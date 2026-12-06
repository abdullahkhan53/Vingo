import React from "react";

function Footer() {
    return (
        <footer className=" text-white w-full mt-12 border-t border-white/15">
            <div className="bg-[#ff4d2d] rounded-lg max-w-6xl mx-auto px-6 py-8 flex flex-col md:flex-row items-center md:items-start justify-between gap-6">
                
                {/* Brand & Copyright */}
                <div className="flex-1 text-center md:text-left space-y-1">
                    <h2 className="text-xl font-bold tracking-wide">Vingo</h2>
                    <p className="text-sm text-white/85">
                        Fast & reliable local deliveries right to your door.
                    </p>
                </div>

                {/* Quick Navigation */}
                <div className="flex-1 flex flex-col items-center space-y-2">
                    <span className="text-xs uppercase tracking-wider text-white/75 font-semibold">
                        Quick Links
                    </span>
                    <nav className="flex flex-wrap justify-center gap-7 text-sm font-medium">
                        <a href="/" className="hover:underline underline-offset-4 transition">
                            Home
                        </a>
                        <a href="/about" className="hover:underline underline-offset-4 transition">
                            About Us
                        </a>
                        <a href="/contact" className="hover:underline underline-offset-4 transition">
                            Contact Us
                        </a>
                    </nav>
                </div>

                {/* Social / Follow Us */}
                <div className="flex-1 flex flex-col items-center md:items-end space-y-2">
                    <span className="text-xs uppercase tracking-wider text-white/75 font-semibold">
                        Follow Us
                    </span>
                    <div className="flex items-center gap-3 text-sm">
                        <a
                            href="#instagram"
                            className="px-3 py-1 rounded-full bg-white/15 hover:bg-white hover:text-[#ff4d2d] transition"
                        >
                            Instagram
                        </a>
                        <a
                            href="#facebook"
                            className="px-3 py-1 rounded-full bg-white/15 hover:bg-white hover:text-[#ff4d2d] transition"
                        >
                            Facebook
                        </a>
                    </div>
                </div>

            </div>

            {/* Bottom Bar */}
            <div className="border-t border-white/15 py-3 px-6 text-center text-xs text-white/80">
                © {new Date().getFullYear()} Vingo. All rights reserved.
            </div>
        </footer>
    );
}

export default Footer;