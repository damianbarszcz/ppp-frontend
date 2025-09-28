import React from "react";

interface Section {
    id: string;
    label: string;
    description: string;
}

interface ProfileCreatorFormSelectionProps {
    activeSection: string;
    setActiveSection: (sectionId: string) => void;
}

const sections: Section[] = [
    {
        id: 'basic',
        label: 'Podstawowe',
        description: 'Podstawowe informacje o Tobie'
    },
    {
        id: 'collaboration',
        label: 'Współpraca',
        description: 'Obszary i tryby współpracy'
    },
    {
        id: 'experience',
        label: 'Doświadczenie',
        description: 'Poziom, branże i umiejętności'
    },
    {
        id: 'format',
        label: 'Format pracy',
        description: 'Typ projektu i zaangażowanie'
    },
    {
        id: 'preferences',
        label: 'Preferencje',
        description: 'Status i dodatkowe uwagi'
    }
];

const ProfileCreatorFormSelection: React.FC<ProfileCreatorFormSelectionProps> = ({
    activeSection,
    setActiveSection
}) => {
    return (
        <div className="mb-8">
            <div className="flex space-x-1 bg-app-white border border-app-dark-white p-1 rounded-md">
                {sections.map(section => (
                    <button
                        key={section.id}
                        type="button"
                        onClick={() => setActiveSection(section.id)}
                        className={`flex-1 py-3 px-4 rounded-md text-base font-medium transition-all duration-200 ${
                            activeSection === section.id ?
                                'bg-app-blue text-white shadow-sm' :
                                'text-gray-600 hover:text-app-blue hover:bg-gray-50'
                        }`}
                    >
                        <div className="text-center">
                            <div className="font-semibold">{section.label}</div>
                            <div className="text-xs opacity-75 mt-1">{section.description}</div>
                        </div>
                    </button>
                ))}
            </div>
        </div>
    );
};

export default ProfileCreatorFormSelection;