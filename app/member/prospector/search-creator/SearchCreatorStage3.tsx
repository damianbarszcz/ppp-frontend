import React, { useState } from "react";
import Button from "@/app/components/ui/Button";
import { EXPERIENCE_LEVELS, INDUSTRIES } from "@/app/constans/profileContans";
import InputRadio from "@/app/components/ui/InputRadio";
import InputCheckbox from "@/app/components/ui/InputCheckbox";
import ProfileCreatorFormSkillInput from "@/app/member/prospector/profile/ProfileCreatorFormSkillInput";

interface SearchCreatorStage3Props {
    nextStage: () => void;
    updateFormData: (data: any) => void;
    formData: any;
}

const SearchCreatorStage3: React.FC<SearchCreatorStage3Props> = ({
     nextStage,
     updateFormData,
     formData
}) => {
    const [selectedExperienceLevel, setSelectedExperienceLevel] = useState<string>(
        formData.experience_level || ''
    );
    const [selectedIndustries, setSelectedIndustries] = useState<string[]>(
        formData.industries || []
    );
    const [requiredSkills, setRequiredSkills] = useState<string[]>(
        formData.required_skills || []
    );

    const handleExperienceLevelSelect = (levelId: string) => {
        setSelectedExperienceLevel(levelId);
        updateFormData({ experience_level: levelId });
    };

    const toggleIndustry = (industryId: string) => {
        const newIndustries = selectedIndustries.includes(industryId)
            ? selectedIndustries.filter(i => i !== industryId)
            : [...selectedIndustries, industryId];

        setSelectedIndustries(newIndustries);
        updateFormData({ industries: newIndustries });
    };

    const handleSkillAdd = (skill: string) => {
        if (skill.trim() && !requiredSkills.includes(skill.trim())) {
            const updatedSkills = [...requiredSkills, skill.trim()];
            setRequiredSkills(updatedSkills);
            updateFormData({ required_skills: updatedSkills });
        }
    };

    const handleSkillRemove = (index: number) => {
        const updatedSkills = requiredSkills.filter((_, i) => i !== index);
        setRequiredSkills(updatedSkills);
        updateFormData({ required_skills: updatedSkills });
    };

    const canProceed = selectedExperienceLevel && selectedIndustries.length > 0;

    return (
        <div className="max-w-5xl min-h-[90vh] max-h-[90vh] m-auto flex flex-col py-10 overflow-y-auto hide-scrollbar">
            <div className="flex flex-col justify-between flex-1 global--border-d-white rounded-md p-10">
                <header>
                    <h1 className="text-2xl font-bold text-app-dark mb-4">Kompetencje i doświadczenie</h1>
                    <p className="text-base font-regular text-app-silver leading-[30px]">
                        Określ jakiego poziomu doświadczenia i umiejętności szukasz u współpracowników.
                    </p>
                </header>

                <div className="flex-1">
                    <div className="mt-10 mb-10">
                        <header>
                            <h2 className="text-lg font-semibold text-app-dark mb-4">Oczekiwany poziom doświadczenia</h2>
                            <p className="text-sm text-app-silver mb-4">Jaki poziom doświadczenia powinni mieć współpracownicy:</p>
                        </header>

                        <div className="grid grid-cols-1 gap-3">
                            {EXPERIENCE_LEVELS.map(level => (
                                <InputRadio
                                    key={level.id}
                                    id={level.id}
                                    label={level.label}
                                    isSelected={selectedExperienceLevel === level.id}
                                    onSelect={handleExperienceLevelSelect}
                                    name="experienceLevel"
                                    uiType="light"
                                    required={true}
                                />
                            ))}
                        </div>
                    </div>

                    <div className="mt-10 mb-10">
                        <header>
                            <h2 className="text-lg font-semibold text-app-dark mb-4">Interesujące branże</h2>
                            <p className="text-sm text-app-silver mb-4">Wybierz branże w których szukasz współpracowników:</p>
                        </header>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {INDUSTRIES.map(industry => (
                                <InputCheckbox
                                    key={industry.id}
                                    id={industry.id}
                                    label={industry.label}
                                    isSelected={selectedIndustries.includes(industry.id)}
                                    onToggle={() => toggleIndustry(industry.id)}
                                    type="checkbox"
                                    uiType="light"
                                />
                            ))}
                        </div>
                    </div>

                    <div className="mt-10 mb-10">
                        <header>
                            <h2 className="text-lg font-semibold text-app-dark mb-4">Pożądane umiejętności</h2>
                            <p className="text-sm text-app-silver mb-4">Dodaj umiejętności, które będą przydatne w współpracy (opcjonalnie):</p>
                        </header>

                        <ProfileCreatorFormSkillInput
                            skills={requiredSkills}
                            onAdd={handleSkillAdd}
                            onRemove={handleSkillRemove}
                            placeholder="np. React, Python, SEO, Photoshop..."
                        />
                    </div>
                </div>

                <div className="flex justify-end items-center mt-6">
                    <Button type="button" uiType="primary" size="regularSize" onClick={nextStage} disabled={!canProceed}>Dalej</Button>
                </div>
            </div>
        </div>
    );
};

export default SearchCreatorStage3;