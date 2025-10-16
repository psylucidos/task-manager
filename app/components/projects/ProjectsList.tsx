import React from 'react';
import { StyleSheet, View, ScrollView } from 'react-native';
import { ListItem, Icon, Text, Button, Overlay, Input } from '@rneui/themed';
// axios
import api from '../../axios';
// redux
import { useSelector, useDispatch } from 'react-redux';
import { AppDispatch } from '../../redux/store';
import { selectAllProjects } from '../../redux/selectors/projectSelectors';
import { setSelectedProject, setProjects, setBaseProjectId, updateProject, deleteProject, createProject } from '../../redux/slices/projectsSlice';
// types
import Project from '../../types/Project.interface';
// router
import { useRouter } from 'expo-router';

export default function ProjectsList() {
  const router = useRouter();

  // redux
  const dispatch = useDispatch<AppDispatch>();
  const localProjects: Project[] = useSelector(selectAllProjects());

  // navigate functions
  const linkToProject = (projectId: string | number) => {
    router.navigate(`/projects/${projectId}`);
  }

  const fetchProjects = () => {
    api.get('/projects/get')
      .then((res) => {
        console.log(res);
        const data: Project[] = res.data;
        dispatch(setProjects(data));

        const baseProject = data.find((current: Project) => current.isBaseProject);
        if (baseProject) {
          dispatch(setSelectedProject(baseProject.id));
          dispatch(setBaseProjectId(baseProject.id));
        }
      })
      .catch((err) => {
        console.log(err);
      });
  }

  const [editVisible, setEditVisible] = React.useState(false);
  const [deleteVisible, setDeleteVisible] = React.useState(false);
  const [addVisible, setAddVisible] = React.useState(false);
  const [currentProject, setCurrentProject] = React.useState<Project | null>(null);
  const [newName, setNewName] = React.useState("");
  const [loading, setLoading] = React.useState(false);

  const openEdit = (project: Project) => {
    setCurrentProject(project);
    setNewName(project.name);
    setEditVisible(true);
  };

  const openDelete = (project: Project) => {
    setCurrentProject(project);
    setDeleteVisible(true);
  };

  const openAdd = () => {
    setNewName('');
    setAddVisible(true);
  };

  const confirmEdit = () => {
    if (currentProject) {
      setLoading(true);
      api.put(`/projects/update/${currentProject.id}`, {
        name: newName
      })
        .then((res) => {
          console.log(res);
          const updatedProject: Project = res.data;
          dispatch(updateProject(updatedProject));
        })
        .catch((err) => {
          console.log(err);
        })
        .finally(() => {
          setEditVisible(false);
          setLoading(false);
        });
    }
  };

  const confirmDelete = () => {
    if (currentProject) {
      setLoading(true);
      api.delete(`/projects/delete/${currentProject.id}`)
        .then((res) => {
          console.log(res);
          dispatch(deleteProject(currentProject.id));
        })
        .catch((err) => {
          console.log(err);
        })
        .finally(() => {
          setDeleteVisible(false);
          setLoading(false);
        });
    }
  };

  const confirmAdd = () => {
    setLoading(true);
    api.post(`/projects/create`, {
      name: newName
    })
      .then((res) => {
        const createdProject: Project = res.data;
        dispatch(createProject(createdProject));
      })
      .catch((err) => {
        console.log(err);
      })
      .finally(() => {
        setAddVisible(false);
        setNewName('');
        setLoading(false);
      });
  }

  React.useEffect(() => {
    fetchProjects();
  }, []);

  return (
    <View style={styles.container}>
      <Text h4 style={styles.subheader}>Projects</Text>
      
      <ScrollView>
        {localProjects.length ? (
          <>
            {localProjects.map((project: Project) => (
              <ListItem
                key={project.id}
                bottomDivider
                onPress={() => linkToProject(project.id)}
                containerStyle={styles.listItem}
              >
                <ListItem.Content>
                  <ListItem.Title>{project.name}</ListItem.Title>
                </ListItem.Content>
                <Icon
                  name="edit"
                  type="material"
                  color="#718096"
                  size={24}
                  onPress={() => openEdit(project)}
                  containerStyle={styles.iconButton}
                />
                <Icon
                  name="delete"
                  type="material"
                  color="#EF4444"
                  size={24}
                  onPress={() => openDelete(project)}
                  containerStyle={styles.iconButton}
                />
              </ListItem>
            ))}
            
            <ListItem
              onPress={openAdd}
              containerStyle={[styles.listItem, styles.addButton]}
            >
              <Icon name="add" type="material" color="#3182CE" />
              <ListItem.Content>
                <ListItem.Title style={{ color: '#3182CE' }}>
                  Add Project
                </ListItem.Title>
              </ListItem.Content>
            </ListItem>
          </>
        ) : (
          <View style={styles.loadingContainer}>
            <Text>Loading...</Text>
          </View>
        )}
      </ScrollView>

      {/* Edit Dialog */}
      <Overlay
        isVisible={editVisible}
        onBackdropPress={() => !loading && setEditVisible(false)}
        overlayStyle={styles.overlay}
      >
        <>
          <Text h4 style={styles.dialogTitle}>Edit Project</Text>
          <Input
            placeholder="Project name"
            value={newName}
            onChangeText={setNewName}
            containerStyle={styles.input}
            disabled={loading}
          />
          <View style={styles.dialogActions}>
            <Button
              title="Cancel"
              type="outline"
              onPress={() => setEditVisible(false)}
              buttonStyle={styles.cancelButton}
              disabled={loading}
            />
            <Button
              title="Save"
              onPress={confirmEdit}
              buttonStyle={styles.confirmButton}
              loading={loading}
              disabled={loading || !newName.trim()}
            />
          </View>
        </>
      </Overlay>

      {/* Add Dialog */}
      <Overlay
        isVisible={addVisible}
        onBackdropPress={() => !loading && setAddVisible(false)}
        overlayStyle={styles.overlay}
      >
        <>
          <Text h4 style={styles.dialogTitle}>Add Project</Text>
          <Input
            placeholder="Project name"
            value={newName}
            onChangeText={setNewName}
            containerStyle={styles.input}
            disabled={loading}
          />
          <View style={styles.dialogActions}>
            <Button
              title="Cancel"
              type="outline"
              onPress={() => setAddVisible(false)}
              buttonStyle={styles.cancelButton}
              disabled={loading}
            />
            <Button
              title="Add"
              onPress={confirmAdd}
              buttonStyle={styles.confirmButton}
              loading={loading}
              disabled={loading || !newName.trim()}
            />
          </View>
        </>
      </Overlay>

      {/* Delete Confirmation Dialog */}
      <Overlay
        isVisible={deleteVisible}
        onBackdropPress={() => !loading && setDeleteVisible(false)}
        overlayStyle={styles.overlay}
      >
        <>
          <Text h4 style={styles.dialogTitle}>Delete Project</Text>
          <Text style={styles.dialogContent}>
            Are you sure you want to delete "{currentProject?.name}"?
          </Text>
          <View style={styles.dialogActions}>
            <Button
              title="Cancel"
              type="outline"
              onPress={() => setDeleteVisible(false)}
              buttonStyle={styles.cancelButton}
              disabled={loading}
            />
            <Button
              title="Delete"
              onPress={confirmDelete}
              buttonStyle={[styles.confirmButton, { backgroundColor: '#EF4444' }]}
              loading={loading}
              disabled={loading}
              color="error"
            />
          </View>
        </>
      </Overlay>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  subheader: {
    padding: 20,
    paddingBottom: 10,
    color: '#374151',
  },
  listItem: {
    backgroundColor: '#fff',
  },
  addButton: {
    marginTop: 10,
  },
  iconButton: {
    padding: 8,
  },
  loadingContainer: {
    padding: 20,
    alignItems: 'center',
  },
  overlay: {
    width: '90%',
    maxWidth: 400,
    padding: 20,
    borderRadius: 8,
  },
  dialogTitle: {
    marginBottom: 20,
    color: '#1F2937',
  },
  dialogContent: {
    fontSize: 16,
    marginBottom: 20,
    color: '#4B5563',
  },
  input: {
    marginBottom: 20,
  },
  dialogActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
  },
  cancelButton: {
    borderColor: '#9CA3AF',
    borderRadius: 6,
    paddingHorizontal: 20,
  },
  confirmButton: {
    backgroundColor: '#3182CE',
    borderRadius: 6,
    paddingHorizontal: 20,
  }
});