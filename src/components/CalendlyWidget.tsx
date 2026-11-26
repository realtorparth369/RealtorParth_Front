import { PopupModal } from 'react-calendly';

interface CalendlyWidgetProps {
    isOpen: boolean;
    onClose: () => void;
}

export default function CalendlyWidget({ isOpen, onClose }: CalendlyWidgetProps) {
    return (
        <PopupModal
            url="https://calendly.com/hello-realtorparth/30min"
            pageSettings={{
                backgroundColor: 'ffffff',
                hideEventTypeDetails: false,
                hideLandingPageDetails: false,
                primaryColor: 'B8860B',
                textColor: '4d5055'
            }}
            utm={{}}
            prefill={{}}
            onModalClose={onClose}
            open={isOpen}
            rootElement={document.getElementById("root")!}
        />
    );
}
