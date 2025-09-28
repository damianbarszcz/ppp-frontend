import React, { useState } from "react";
import Button from "@/app/components/ui/Button";
import { useAuth } from "@/app/context/AuthContext";
import {
    PROJECT_TYPES,
    TIME_COMMITMENTS,
    WORK_MODES,
    BUDGET_RANGES
} from "@/app/constans/profileContans";
import { API_CONFIG } from "@/app/config/global";
import InputRadio from "@/app/components/ui/InputRadio";
import InputCheckbox from "@/app/components/ui/InputCheckbox";
import Input from "@/app/components/ui/Input";
import Textarea from "@/app/components/ui/Textarea";

interface SearchCreatorStage4Props {
    nextStage: () => void;
    updateFormData: (data: any) => void;
    formData: any;
}

const SearchCreatorStage4: React.FC<SearchCreatorStage4Props> = ({
     nextStage,
     updateFormData,
     formData
}) => {
    const { user } = useAuth();

    const [selectedProjectType, setSelectedProjectType] = useState<string>(
        formData.project_type || ''
    );
    const [selectedTimeCommitment, setSelectedTimeCommitment] = useState<string>(
        formData.time_commitment || ''
    );
    const [selectedWorkModes, setSelectedWorkModes] = useState<string[]>(
        formData.work_modes || []
    );
    const [selectedBudgetRange, setSelectedBudgetRange] = useState<string>(
        formData.budget_range || ''
    );
    const [location, setLocation] = useState<string>(
        formData.location || ''
    );
    const [additionalNotes, setAdditionalNotes] = useState<string>(
        formData.additional_notes || ''
    );
    const [isSearching, setIsSearching] = useState(false);

    const handleProjectTypeSelect = (typeId: string) => {
        setSelectedProjectType(typeId);
        updateFormData({ project_type: typeId });
    };

    const handleTimeCommitmentSelect = (commitmentId: string) => {
        setSelectedTimeCommitment(commitmentId);
        updateFormData({ time_commitment: commitmentId });
    };

    const toggleWorkMode = (modeId: string) => {
        const newModes = selectedWorkModes.includes(modeId)
            ? selectedWorkModes.filter(m => m !== modeId)
            : [...selectedWorkModes, modeId];

        setSelectedWorkModes(newModes);
        updateFormData({ work_modes: newModes });
    };

    const handleBudgetRangeSelect = (rangeId: string) => {
        setSelectedBudgetRange(rangeId);
        updateFormData({ budget_range: rangeId });
    };

    const handleLocationChange = (value: string) => {
        setLocation(value);
        updateFormData({ location: value });
    };

    const handleNotesChange = (value: string) => {
        if (value.length <= 1000) {
            setAdditionalNotes(value);
            updateFormData({ additional_notes: value });
        }
    };

    const saveSearchHistory = async (searchCriteria: any) => {
        if (!user?.id) return;

        try {
             await fetch(`${API_CONFIG.baseUrl}/api/prospector-profile/save-search-history`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                credentials: 'include',
                body: JSON.stringify({
                    user_id: user.id,
                    searchData: {
                        collaboration_areas: searchCriteria.collaboration_areas,
                        experience_level: searchCriteria.experience_level,
                        industries: searchCriteria.industries,
                        required_skills: searchCriteria.required_skills,
                        project_type: searchCriteria.project_type,
                        time_commitment: searchCriteria.time_commitment,
                        work_modes: searchCriteria.work_modes,
                        budget_range: searchCriteria.budget_range,
                        location: searchCriteria.location,
                        additional_notes: searchCriteria.additional_notes
                    }
                })
            });
        } catch (error) {
            console.error('Błąd podczas zapisywania historii:', error);
        }
    };

    const handleSubmitToMicroservice = async () => {
        if (!canProceed) return;
        if (!user?.id) return;

        setIsSearching(true);

        try {
            const searchCriteria = {
                timestamp: new Date().toISOString(),
                collaboration_areas: formData.collaboration_areas || [],
                experience_level: formData.experience_level || '',
                industries: formData.industries || [],
                required_skills: formData.required_skills || [],
                project_type: selectedProjectType,
                time_commitment: selectedTimeCommitment,
                work_modes: selectedWorkModes,
                budget_range: selectedBudgetRange,
                location: location || null,
                additional_notes: additionalNotes || null
            };

            const response = await fetch(`${process.env.NEXT_PUBLIC_ALGORITHM_SERVICE_URL}/api/partner-matching?user_id=${user.id}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify(searchCriteria)
            });

            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(`HTTP ${response.status}: ${errorText}`);
            }

            const result = await response.json();

            if (result.success) {
                await saveSearchHistory(searchCriteria);

                sessionStorage.setItem('searchId', result.search_id);
                sessionStorage.setItem('searchCriteria', JSON.stringify(searchCriteria));
                sessionStorage.setItem('searchResults', JSON.stringify(result));

                console.log('Otrzymane wyniki:', result);
                nextStage();
            } else {
                throw new Error(result.message || 'Błąd wyszukiwania');
            }

        } catch (error: any) {
            console.error('Błąd podczas wyszukiwania:', error);

            sessionStorage.removeItem('searchResults');
            sessionStorage.removeItem('searchId');

            nextStage();
        } finally {
            setIsSearching(false);
        }
    };

    const canProceed = selectedProjectType && selectedTimeCommitment &&
        selectedWorkModes.length > 0 && selectedBudgetRange;

    return (
        <div className="max-w-5xl min-h-[90vh] max-h-[90vh] m-auto flex flex-col py-10 overflow-y-auto hide-scrollbar">
            <div className="flex flex-col justify-between flex-1 global--border-d-white rounded-md p-10">
                <header>
                    <h1 className="text-2xl font-bold text-app-dark mb-4">Format współpracy</h1>
                    <p className="text-base font-regular text-app-silver leading-[30px]">
                        Określ warunki i format współpracy z potencjalnymi partnerami.
                    </p>
                </header>

                <div className="flex-1">
                    <div className="mt-10 mb-10">
                        <header>
                            <h2 className="text-lg font-semibold text-app-dark mb-4">Rodzaj projektu</h2>
                            <p className="text-sm text-app-silver mb-4">Wybierz rodzaj współpracy:</p>
                        </header>

                        <div className="grid grid-cols-1 gap-3">
                            {PROJECT_TYPES.map(type => (
                                <InputRadio
                                    key={type.id}
                                    id={type.id}
                                    label={type.label}
                                    isSelected={selectedProjectType === type.id}
                                    onSelect={handleProjectTypeSelect}
                                    name="projectType"
                                    uiType="light"
                                    required={true}
                                />
                            ))}
                        </div>
                    </div>

                    <div className="mt-10 mb-10">
                        <header>
                            <h2 className="text-lg font-semibold text-app-dark mb-4">Zaangażowanie czasowe</h2>
                            <p className="text-sm text-app-silver mb-4">Ile czasu ma poświęcać współpracownik:</p>
                        </header>

                        <div className="grid grid-cols-1 gap-3">
                            {TIME_COMMITMENTS.map(commitment => (
                                <InputRadio
                                    key={commitment.id}
                                    id={commitment.id}
                                    label={commitment.label}
                                    isSelected={selectedTimeCommitment === commitment.id}
                                    onSelect={handleTimeCommitmentSelect}
                                    name="timeCommitment"
                                    uiType="light"
                                    required={true}
                                />
                            ))}
                        </div>
                    </div>

                    <div className="mt-10 mb-10">
                        <header>
                            <h2 className="text-lg font-semibold text-app-dark mb-4">Tryb pracy</h2>
                            <p className="text-sm text-app-silver mb-4">Preferowane formaty pracy:</p>
                        </header>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {WORK_MODES.map(mode => (
                                <InputCheckbox
                                    key={mode.id}
                                    id={mode.id}
                                    label={mode.label}
                                    isSelected={selectedWorkModes.includes(mode.id)}
                                    onToggle={() => toggleWorkMode(mode.id)}
                                    type="checkbox"
                                    uiType="light"
                                />
                            ))}
                        </div>
                    </div>

                    <div className="mt-10 mb-10">
                        <header>
                            <h2 className="text-lg font-semibold text-app-dark mb-4">Budżet</h2>
                            <p className="text-sm text-app-silver mb-4">Planowany zakres wynagrodzeń:</p>
                        </header>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {BUDGET_RANGES.map(range => (
                                <InputRadio
                                    key={range.id}
                                    id={range.id}
                                    label={range.label}
                                    isSelected={selectedBudgetRange === range.id}
                                    onSelect={handleBudgetRangeSelect}
                                    name="budgetRange"
                                    uiType="light"
                                    required={true}
                                />
                            ))}
                        </div>
                    </div>

                    <div className="mt-10 mb-10">
                        <header>
                            <h2 className="text-lg font-semibold text-app-dark mb-4">Lokalizacja</h2>
                            <p className="text-sm text-app-silver mb-4">Preferowana lokalizacja współpracownika (opcjonalnie):</p>
                        </header>

                        <Input
                            isLabel={false}
                            labelCaption=""
                            name="location"
                            type="text"
                            placeholder="np. Warszawa, Kraków, cała Polska"
                            uiType="light"
                            value={location}
                            onChange={(e) => handleLocationChange(e.target.value)}
                            validateError = ""
                        />
                    </div>

                    <div className="mt-10 mb-10">
                        <header>
                            <h2 className="text-lg font-semibold text-app-dark mb-4">Dodatkowe uwagi</h2>
                            <p className="text-sm text-app-silver mb-4">
                                Opisz szczegółowo czego szukasz lub dodaj inne ważne informacje (opcjonalnie):
                            </p>
                        </header>

                        <Textarea
                            isLabel={false}
                            labelCaption=""
                            name="additional-notes"
                            type="text"
                            placeholder="Opisz dokładniej swoje oczekiwania, specyficzne wymagania projektowe, kulturę pracy, którą chcesz budować w zespole.."
                            uiType="light"
                            value={additionalNotes}
                            onChange={(e) => handleNotesChange(e.target.value)}
                            validateError=""
                            rows={6}
                        />

                        <div className="mt-2 text-xs text-app-silver">
                            {additionalNotes.length}/1000 znaków
                        </div>
                    </div>
                </div>

                <div className="flex justify-between items-center mt-6">
                    <div className="text-sm text-app-silver">
                        {selectedWorkModes.length > 0 && (
                            <span>
                                Wybrano: {selectedWorkModes.length} tryb{selectedWorkModes.length > 1 ? 'y' : ''} pracy
                                {location && ', lokalizacja: ' + location}
                            </span>
                        )}
                    </div>

                    <Button type="button"
                        uiType="primary"
                        size="regularSize"
                        onClick={handleSubmitToMicroservice}
                        disabled={!canProceed || isSearching}
                    >
                        {isSearching ? 'Generuję wyniki...' : 'Generuj wyniki'}
                    </Button>
                </div>
            </div>
        </div>
    );
};

export default SearchCreatorStage4;