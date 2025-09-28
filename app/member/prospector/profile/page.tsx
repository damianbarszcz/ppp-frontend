"use client";
import React, { useEffect, useState } from "react";
import { useAuth } from "@/app/context/AuthContext";
import axios from "axios";
import { API_CONFIG } from "@/app/config/global";
import ProtectedRoute from '@/app/routes/protected/ProtectedRoute';
import Navigation from "@/app/components/navigation/Navigation";
import ProfileCreatorForm from "./ProfileCreatorForm";
import Message from "@/app/components/ui/Message";
import {
    ProfileCreatorValidationFrontendError,
    ValidationError,
    ProspectorProfileFormData
} from "@/app/types";

export default function ProfilePage() {
    const { user, logout } = useAuth();
    const [accountDropdownOpen, setAccountDropdownOpen] = useState(false);
    const [notifyDropdownOpen, setNotifyDropdownOpen] = useState(false);
    const [msgSuccess, setMsgSuccess] = useState('');
    const [profileExists, setProfileExists] = useState(false);
    const [profileId, setProfileId] = useState<number | null>(null);

    const [formData, setFormData] = useState<ProspectorProfileFormData>({
        about_me: "",
        specialization: "",
        location: "",
        collaboration_areas: [],
        work_modes: [],
        experience_level: "",
        industries: [],
        required_skills: [],
        project_type: "",
        time_commitment: "",
        budget_range: "",
        availability_status: "active",
        additional_notes: ""
    });

    const [validationErrors, setValidationErrors] = useState<ProfileCreatorValidationFrontendError>({
        aboutMeError: "",
        specializationError: "",
        collaborationAreasError: "",
        workModesError: "",
        experienceLevelError: "",
        industriesError: "",
        projectTypeError: "",
        timeCommitmentError: "",
        budgetRangeError: "",
    });

    useEffect(() => {
        const msgSuccessBox = sessionStorage.getItem('profileCreateSuccessMessage');
        if (msgSuccessBox) {
            setMsgSuccess(msgSuccessBox);
            sessionStorage.removeItem('profileCreateSuccessMessage');
        }
    }, []);

    useEffect(() => {
        const fetchProspectorProfile = async () => {
            if (!user?.id) return;
            try {
                const response = await axios.get(`${API_CONFIG.baseUrl}${API_CONFIG.endpoints.profile.getProspectorProfile + user.id}`);

                if (response.data.success && response.data.data) {
                    const profileData = response.data.data;

                    setFormData({
                        about_me: profileData.about_me || "",
                        specialization: profileData.specialization || "",
                        location: profileData.location || "",
                        collaboration_areas: profileData.collaboration_areas || [],
                        work_modes: profileData.work_modes || [],
                        experience_level: profileData.experience_level || "",
                        industries: profileData.industries || [],
                        required_skills: profileData.required_skills || [],
                        project_type: profileData.project_type || "",
                        time_commitment: profileData.time_commitment || "",
                        budget_range: profileData.budget_range || "",
                        availability_status: profileData.availability_status || "active",
                        additional_notes: profileData.additional_notes || ""
                    });

                    setProfileExists(true);
                    setProfileId(profileData.id);
                }
            } catch (error) {
                if (error.response?.status === 404) {
                    setProfileExists(false);
                } else {
                    console.error('Błąd podczas ładowania profilu:', error);
                }
            }
        };

        fetchProspectorProfile();
    }, [user?.id]);

    const updateFormData = (data: Partial<ProspectorProfileFormData>) => {
        setFormData(prev => ({ ...prev, ...data }));
    };

    const clearAllErrors = () => {
        setValidationErrors({
            aboutMeError: "",
            specializationError: "",
            collaborationAreasError: "",
            workModesError: "",
            experienceLevelError: "",
            industriesError: "",
            projectTypeError: "",
            timeCommitmentError: "",
            budgetRangeError: "",
        });
    };

    const getValidationErrors = (errors: ValidationError[]) => {
        clearAllErrors();
        const newErrors: ProfileCreatorValidationFrontendError = {
            aboutMeError: "",
            specializationError: "",
            collaborationAreasError: "",
            workModesError: "",
            experienceLevelError: "",
            industriesError: "",
            projectTypeError: "",
            timeCommitmentError: "",
            budgetRangeError: "",
        };

        errors.forEach((error) => {
            switch (error.field) {
                case 'about_me':
                    newErrors.aboutMeError = error.message;
                    break;
                case 'specialization':
                    newErrors.specializationError = error.message;
                    break;
                case 'collaboration_areas':
                    newErrors.collaborationAreasError = error.message;
                    break;
                case 'work_modes':
                    newErrors.workModesError = error.message;
                    break;
                case 'experience_level':
                    newErrors.experienceLevelError = error.message;
                    break;
                case 'industries':
                    newErrors.industriesError = error.message;
                    break;
                case 'project_type':
                    newErrors.projectTypeError = error.message;
                    break;
                case 'time_commitment':
                    newErrors.timeCommitmentError = error.message;
                    break;
                case 'budget_range':
                    newErrors.budgetRangeError = error.message;
                    break;
            }
        });
        setValidationErrors(newErrors);
    };

    const publishProspectorProfile = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user?.id) return;

        try {
            const apiData = {
                user_id: user.id,
                about_me: formData.about_me,
                specialization: formData.specialization,
                location: formData.location,
                collaboration_areas: formData.collaboration_areas,
                work_modes: formData.work_modes,
                experience_level: formData.experience_level,
                industries: formData.industries,
                required_skills: formData.required_skills,
                project_type: formData.project_type,
                time_commitment: formData.time_commitment,
                budget_range: formData.budget_range,
                availability_status: formData.availability_status,
                additional_notes: formData.additional_notes
            };

            let response;
            if (profileExists) {
                response = await axios.put(
                    `${API_CONFIG.baseUrl}${API_CONFIG.endpoints.profile.updateProspectorProfile + user.id}`,
                    apiData
                );
            } else {
                response = await axios.post(
                    `${API_CONFIG.baseUrl}${API_CONFIG.endpoints.profile.publishProspectorProfile}`,
                    apiData
                );
            }

            if (response.data.success) {
                clearAllErrors();

                const successMessage = profileExists
                    ? 'Profil został pomyślnie zaktualizowany!'
                    : response.data.message;

                sessionStorage.setItem('profileCreateSuccessMessage', successMessage);

                if (!profileExists) {
                    setProfileExists(true);
                    setProfileId(response.data.data?.id);
                }
                window.location.reload();
            }
        } catch (error) {
            if (error.response?.status === 422 && error.response?.data?.errors) {
                getValidationErrors(error.response.data.errors);
            } else {
                console.error('Wystąpił błąd:', error.message);
            }
        }
    };

    return (
        <ProtectedRoute>
            {msgSuccess && <Message message={msgSuccess} type="success" />}

            <Navigation
                activeSection="profile"
                user={user!}
                handleLogout={logout}
                accountDropdownOpen={accountDropdownOpen}
                setAccountDropdownOpen={setAccountDropdownOpen}
                notifyDropdownOpen={notifyDropdownOpen}
                setNotifyDropdownOpen={setNotifyDropdownOpen}
                type="standard"
            />

            <ProfileCreatorForm
                formData={formData}
                updateFormData={updateFormData}
                publishProspectorProfile={publishProspectorProfile}
                validationErrors={validationErrors}
            />
        </ProtectedRoute>
    );
}