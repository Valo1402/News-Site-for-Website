const Footer = () => {
    return (
        <footer className="bg-background border-t border-border py-12">
            <div className="container mx-auto px-6 text-center">
                <p className="text-muted-foreground text-sm font-body">
                    &copy; {new Date().getFullYear()} News Site Template. All rights reserved.
                </p>
            </div>
        </footer>
    );
};

export default Footer;
